"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef } from "react";
import ReadingProgress from "@/components/PDFReader/ReadingProgress";
import { useSpeechReader } from "@/hooks/useSpeechReader";
import type { ReaderStatus } from "@/lib/speech-engine";
import AudioControls from "./AudioControls";
import ReadingSpeedSelector from "./ReadingSpeedSelector";
import SoundWave from "./SoundWave";
import VoiceSelector from "./VoiceSelector";

interface VoiceReaderProps {
  doc: PDFDocumentProxy;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  onClose: () => void;
}

const STATUS_LABEL: Record<ReaderStatus, string> = {
  idle: "Ready",
  loading: "Preparing the page...",
  speaking: "Reading aloud",
  paused: "Paused",
  finished: "Finished. The last page has been read.",
  empty: "Nothing to read",
  error: "Something went wrong",
};

/** Whispering Pages: reads the open book aloud and follows along sentence by sentence. */
export default function VoiceReader({ doc, page, pageCount, onPageChange, onClose }: VoiceReaderProps) {
  const reader = useSpeechReader({ doc, page, pageCount, onPageChange });
  const transcriptRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLSpanElement>(null);
  const { segments, segmentIndex, status } = reader;
  const active = status === "speaking" || status === "paused" || status === "loading";

  // Keep the sentence being read in view without scrolling the whole page.
  useEffect(() => {
    const box = transcriptRef.current;
    const el = currentRef.current;
    if (!box || !el) return;
    box.scrollTop = el.offsetTop - box.clientHeight / 2 + el.offsetHeight / 2;
  }, [segmentIndex, segments]);

  return (
    <section
      aria-label="Whispering Pages"
      className="rounded-lg border border-hl-gold/40 bg-hl-purple-dark/90 p-4 shadow-[0_0_30px_rgba(155,114,200,0.2)] sm:p-5"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-lg font-semibold text-hl-gold text-glow sm:text-xl">Whispering Pages</h2>
          <p className="text-xs text-hl-text-muted">Listen to this book read aloud</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded border border-hl-purple px-3 py-1 text-sm text-hl-text-muted transition-colors hover:text-hl-text focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
        >
          Close
        </button>
      </div>

      {!reader.supported ? (
        <p role="alert" className="rounded border border-hl-gold/40 bg-hl-black/50 px-4 py-3 text-sm text-hl-text">
          This browser does not support reading aloud. Try a recent version of Chrome, Edge, Safari or Firefox.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-3">
            <SoundWave active={status === "speaking"} />
            <AudioControls
              status={status}
              disabled={false}
              canPrevious={page > 1}
              canNext={page < pageCount}
              onPlay={reader.play}
              onPause={reader.pause}
              onResume={reader.resume}
              onStop={reader.stop}
              onPrevious={() => onPageChange(page - 1)}
              onNext={() => onPageChange(page + 1)}
            />
          </div>

          <p className="text-center text-sm text-hl-text" role="status" aria-live="polite" data-testid="voice-status">
            <span
              aria-hidden="true"
              data-testid="voice-status-dot"
              className={`mr-2 inline-block h-2 w-2 rounded-full align-middle ${
                status === "speaking"
                  ? "bg-hl-gold-glow [animation:status-dot_1.6s_ease-out_infinite]"
                  : status === "paused"
                    ? "bg-hl-mystic"
                    : status === "error" || status === "empty"
                      ? "bg-red-400"
                      : status === "loading"
                        ? "animate-pulse bg-hl-gold"
                        : "bg-hl-text-muted"
              }`}
            />
            <span className="font-semibold text-hl-gold-glow">{STATUS_LABEL[status]}</span>
            <span className="text-hl-text-muted">
              {" "}
              &middot; Page {page} of {pageCount} &middot; Voice:{" "}
              {reader.selectedVoice ? `${reader.selectedVoice.name} (${reader.selectedVoice.lang})` : "browser default"}
              {" "}&middot; {reader.rate}x
            </span>
          </p>

          {reader.message && (
            <p role="alert" className="rounded border border-red-400/50 bg-red-950/40 px-3 py-2 text-sm text-red-200">
              {reader.message}
            </p>
          )}

          {active && segments.length > 0 && (
            <ReadingProgress
              page={segmentIndex + 1}
              pageCount={segments.length}
              unit="Sentence"
              label="Page reading progress"
            />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <VoiceSelector
              voices={reader.voices}
              selected={reader.selectedVoice}
              settled={reader.voicesSettled}
              onSelect={reader.setVoiceURI}
            />
            <ReadingSpeedSelector rate={reader.rate} onChange={reader.setRate} />
          </div>

          {segments.length > 0 && (
            <div
              ref={transcriptRef}
              aria-label="Now reading"
              className="relative max-h-40 overflow-y-auto rounded border border-hl-purple/60 bg-hl-black/50 p-3 text-sm leading-relaxed text-hl-text-muted"
            >
              {segments.map((segment, i) => {
                const current = active && i === segmentIndex;
                return (
                  <span
                    key={i}
                    ref={current ? currentRef : undefined}
                    aria-current={current ? "true" : undefined}
                    className={`rounded-sm px-0.5 transition-colors duration-300 ${
                      current
                        ? `text-hl-gold-glow underline decoration-hl-gold/70 decoration-2 underline-offset-4 ${status === "speaking" ? "[animation:reading-glow_1.8s_ease-in-out_infinite]" : "bg-hl-gold/25"}`
                        : ""
                    }`}
                  >
                    {segment}{" "}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
