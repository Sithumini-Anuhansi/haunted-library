"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useState } from "react";
import { useSummarizer } from "@/hooks/useSummarizer";
import type { SummaryProgress } from "@/lib/summary-client";
import { MODE_INFO } from "@/lib/summary-modes";
import type { SummaryMode } from "@/types/summary";
import SavedSummaries from "./SavedSummaries";
import ScrollLoader from "./ScrollLoader";
import SectionPicker, { defaultChapterSelection, resolveSection, type SectionSelection } from "./SectionPicker";
import SummaryCard from "./SummaryCard";
import SummaryModePicker from "./SummaryModePicker";

interface SummaryPanelProps {
  doc: PDFDocumentProxy;
  bookId: string;
  bookTitle: string;
  onGoToPage: (page: number) => void;
  onClose: () => void;
}

const PHASE_WEIGHTS: Record<SummaryProgress["phase"], [number, number]> = {
  reading: [0, 10],
  notes: [10, 70],
  merging: [70, 85],
  writing: [85, 100],
};

function progressView(progress: SummaryProgress | null): { percent: number; label: string } {
  if (!progress) return { percent: 2, label: "Preparing the spell..." };
  const [from, to] = PHASE_WEIGHTS[progress.phase];
  const fraction = progress.total > 0 ? progress.done / progress.total : 0;
  const percent = Math.round(from + (to - from) * fraction);
  const labels: Record<SummaryProgress["phase"], string> = {
    reading: `Reading the pages... ${progress.done} of ${progress.total}`,
    notes: `Studying the text... part ${Math.min(progress.done + 1, progress.total)} of ${progress.total}`,
    merging: `Combining the notes... ${progress.done} of ${progress.total}`,
    writing: "Writing the final scroll...",
  };
  return { percent, label: labels[progress.phase] };
}

/** The Spell of Summarization: turn a whole document, a chapter or a page range into a scroll. */
export default function SummaryPanel({ doc, bookId, bookTitle, onGoToPage, onClose }: SummaryPanelProps) {
  const summarizer = useSummarizer(doc, bookId, bookTitle);
  const { state, chapters } = summarizer;
  const [mode, setMode] = useState<SummaryMode>("quick");
  const [chosen, setChosen] = useState<SectionSelection>({ kind: "all" });
  const working = state.status === "working";

  // Chapter-wise summaries need a chapter or page range, never the whole document.
  const selection = mode === "chapters" && chosen.kind === "all" ? defaultChapterSelection(chapters, doc.numPages) : chosen;
  const resolved = resolveSection(selection, chapters, doc.numPages);

  function cast() {
    if (!resolved.ok) return;
    void summarizer.generate({ mode, range: resolved.range, sectionLabel: resolved.label });
  }

  const progress = state.status === "working" ? progressView(state.progress) : null;

  return (
    <section
      aria-label="Spell of Summarization"
      className="flex flex-col gap-5 rounded-lg border border-hl-gold/40 bg-hl-purple-dark/90 p-4 shadow-[0_0_30px_rgba(155,114,200,0.2)] sm:p-5"
      onKeyDown={(e) => {
        if (e.key === "Escape" && !working && (e.target as HTMLElement).tagName !== "SELECT") onClose();
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-lg font-semibold text-hl-gold text-glow sm:text-xl">Spell of Summarization</h2>
          <p className="text-xs text-hl-text-muted">Condense these pages into a scroll</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded border border-hl-purple px-3 py-1 text-sm text-hl-text-muted transition-colors hover:text-hl-text focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
        >
          Close
        </button>
      </div>

      <div className="flex flex-col gap-4">
        <SummaryModePicker value={mode} onChange={setMode} disabled={working} />
        <SectionPicker
          mode={mode}
          selection={selection}
          chapters={chapters}
          numPages={doc.numPages}
          disabled={working}
          onChange={setChosen}
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={cast}
            disabled={working || !resolved.ok}
            className="rounded-md border border-hl-gold bg-hl-purple px-5 py-2.5 font-medium tracking-wide text-hl-gold-glow shadow-[0_0_14px_rgba(198,161,91,0.4)] transition-colors hover:bg-hl-purple/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
          >
            Cast the spell: {MODE_INFO[mode].label}
          </button>
          {working && (
            <button
              type="button"
              onClick={summarizer.cancel}
              className="rounded border border-hl-purple px-4 py-2 text-sm text-hl-text-muted transition-colors hover:text-hl-text focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
            >
              Stop
            </button>
          )}
        </div>
      </div>

      {progress && (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-hl-gold/30 bg-hl-black/40 px-4 py-5" role="status" aria-live="polite" data-testid="summary-working">
          <ScrollLoader />
          <p className="text-sm text-hl-text" data-testid="summary-progress-label">{progress.label}</p>
          <div
            role="progressbar"
            aria-label="Summary progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.percent}
            className="h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-hl-purple-dark"
          >
            <div className="h-full rounded-full bg-hl-gold transition-[width] duration-500" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
      )}

      {state.status === "error" && (
        <div
          role="alert"
          className={`flex flex-wrap items-center justify-between gap-3 rounded border px-4 py-3 text-sm ${
            state.unavailable ? "border-hl-gold/40 bg-hl-black/50 text-hl-text" : "border-red-400/50 bg-red-950/40 text-red-200"
          }`}
        >
          <span>{state.message}</span>
          {!state.unavailable && (
            <button
              type="button"
              onClick={cast}
              disabled={!resolved.ok}
              className="rounded border border-red-300/60 px-3 py-1 transition-colors hover:bg-red-900/50 focus-visible:outline-2 focus-visible:outline-red-200"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {summarizer.saveError && (
        <p role="alert" className="rounded border border-red-400/50 bg-red-950/40 px-4 py-2 text-sm text-red-200">
          {summarizer.saveError}
        </p>
      )}

      {state.status === "done" && (
        <div data-testid="summary-result">
          <SummaryCard
            summary={state.result}
            bookTitle={bookTitle}
            onSave={() => void summarizer.save()}
            saved={state.savedId !== null}
            onGoToPage={onGoToPage}
          />
        </div>
      )}

      <SavedSummaries
        summaries={summarizer.saved}
        loaded={summarizer.savedLoaded}
        bookTitle={bookTitle}
        onDelete={(id) => void summarizer.remove(id)}
        onGoToPage={onGoToPage}
      />
    </section>
  );
}
