import type { PDFDocumentProxy } from "pdfjs-dist";
import { findPageWithText, getPageText } from "@/lib/pdf";
import { hasReadableText, splitIntoSegments } from "@/lib/speech";

export type ReaderStatus =
  | "idle"
  | "loading"
  | "speaking"
  | "paused"
  | "finished"
  | "empty"
  | "error";

export interface EngineState {
  status: ReaderStatus;
  /** Sentence-sized pieces of the page being read. */
  segments: string[];
  /** Index of the segment being spoken. */
  segmentIndex: number;
  message: string | null;
}

export const INITIAL_ENGINE_STATE: EngineState = {
  status: "idle",
  segments: [],
  segmentIndex: 0,
  message: null,
};

/** What the engine needs from the reader. Updated on every render via configure(). */
export interface EngineInputs {
  doc: PDFDocumentProxy;
  pageCount: number;
  voice: SpeechSynthesisVoice | null;
  rate: number;
  /** Shows another page in the reader. */
  goToPage(page: number): void;
}
const EMPTY_PAGE_MESSAGE =
  "This page has no text to read. Scanned pages are pictures of text, so they cannot be read aloud.";
const PLAYBACK_ERROR_MESSAGE =
  "Speech stopped unexpectedly. Try another voice, and check that your device sound is on.";

/**
 * Reads PDF pages aloud one sentence at a time with the browser's speech
 * synthesis. Every asynchronous step checks a session number so that a stale
 * callback can never start a second voice on top of the current one.
 */
export class SpeechEngine {
  private session = 0;
  private state: EngineState = INITIAL_ENGINE_STATE;
  /** True from the moment reading starts until it is stopped or finishes. */
  private reading = false;
  private paused = false;
  private restartOnResume = false;
  /** The page the reader is showing (or is about to show). */
  private knownPage: number | null = null;
  /** Chrome can garbage-collect an utterance mid-speech, dropping its events. */
  private keepAlive: SpeechSynthesisUtterance[] = [];

  private inputs: EngineInputs | null = null;

  constructor(private readonly onChange: (state: EngineState) => void) {}

  configure(inputs: EngineInputs) {
    this.inputs = inputs;
  }

  private get input(): EngineInputs {
    if (!this.inputs) throw new Error("SpeechEngine used before configure()");
    return this.inputs;
  }

  private set(patch: Partial<EngineState>) {
    this.state = { ...this.state, ...patch };
    this.onChange(this.state);
  }

  private halt() {
    this.session++;
    this.keepAlive = [];
    const synth = window.speechSynthesis;
    synth.cancel();
    // Some browsers stay paused after cancel(); make sure the next speak() plays.
    synth.resume();
  }

  /** Starts reading the given page, or resumes when paused. Ignored while already reading. */
  async play(page: number) {
    if (this.paused) {
      this.resume();
      return;
    }
    if (this.reading) return;
    this.knownPage = page;
    await this.begin(page);
  }

  pause() {
    if (!this.reading || this.paused || this.state.status !== "speaking") return;
    window.speechSynthesis.pause();
    this.paused = true;
    this.set({ status: "paused" });
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.set({ status: "speaking" });
    if (this.restartOnResume) {
      this.restartOnResume = false;
      this.speakFrom(this.state.segmentIndex);
      return;
    }
    const synth = window.speechSynthesis;
    synth.resume();
    // Some mobile browsers cannot pause and cancel instead; read the sentence again.
    const id = this.session;
    setTimeout(() => {
      if (id === this.session && this.reading && !this.paused && !synth.speaking) {
        this.speakFrom(this.state.segmentIndex);
      }
    }, 400);
  }

  stop() {
    this.halt();
    this.reading = false;
    this.paused = false;
    this.restartOnResume = false;
    this.set({ ...INITIAL_ENGINE_STATE });
  }

  /** Cancels speech without touching React state. For unmounting and page unload. */
  dispose() {
    this.halt();
    this.reading = false;
    this.paused = false;
  }

  /** Applies a new voice or speed straight away by re-reading the current sentence. */
  restartCurrent() {
    if (!this.reading) return;
    if (this.paused) {
      this.restartOnResume = true;
      return;
    }
    if (this.state.status === "speaking") this.speakFrom(this.state.segmentIndex);
  }

  /** Called whenever the reader's page changes, whichever control caused it. */
  notifyPageChanged(page: number) {
    if (this.knownPage === page) return;
    this.knownPage = page;
    if (!this.reading) {
      if (this.state.status !== "idle") this.set({ ...INITIAL_ENGINE_STATE });
      return;
    }
    if (this.paused) {
      this.stop();
      return;
    }
    void this.begin(page);
  }

  private async begin(pageNo: number) {
    const id = ++this.session;
    window.speechSynthesis.cancel();
    this.reading = true;
    this.paused = false;
    this.restartOnResume = false;
    this.set({ status: "loading", message: null, segments: [], segmentIndex: 0 });

    let text: string;
    try {
      text = await getPageText(this.input.doc, pageNo);
    } catch {
      if (id === this.session) this.fail("This page could not be read.");
      return;
    }
    if (id !== this.session) return;

    if (!hasReadableText(text)) {
      this.reading = false;
      this.set({ status: "empty", message: EMPTY_PAGE_MESSAGE, segments: [], segmentIndex: 0 });
      return;
    }
    this.set({ status: "speaking", segments: splitIntoSegments(text), segmentIndex: 0 });
    this.speakFrom(0);
  }

  private speakFrom(index: number) {
    const id = ++this.session;
    const synth = window.speechSynthesis;
    synth.cancel();
    const { segments } = this.state;

    const speakAt = (i: number) => {
      if (id !== this.session) return;
      if (i >= segments.length) {
        void this.finishPage(id);
        return;
      }
      this.set({ segmentIndex: i });
      const utterance = new SpeechSynthesisUtterance(segments[i]);
      const voice = this.input.voice;
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      }
      utterance.rate = this.input.rate;
      utterance.onend = () => speakAt(i + 1);
      utterance.onerror = (event) => {
        if (id !== this.session) return;
        // Our own cancel() calls surface as these two errors; they are not failures.
        if (event.error === "interrupted" || event.error === "canceled") return;
        this.fail(PLAYBACK_ERROR_MESSAGE);
      };
      this.keepAlive = [utterance];
      synth.speak(utterance);
    };
    speakAt(index);
  }

  /** The page is done: carry on with the next page that has text, or finish. */
  private async finishPage(id: number) {
    let next: number | null = null;
    try {
      next = await findPageWithText(this.input.doc, (this.knownPage ?? 0) + 1, this.input.pageCount);
    } catch {
      // Treated as the end of the readable text.
    }
    if (id !== this.session) return;

    if (next === null) {
      this.reading = false;
      this.paused = false;
      this.set({ status: "finished", segmentIndex: 0 });
      return;
    }
    this.knownPage = next;
    this.input.goToPage(next);
    await this.begin(next);
  }

  private fail(message: string) {
    this.halt();
    this.reading = false;
    this.paused = false;
    this.set({ status: "error", message });
  }
}
