"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef } from "react";
import { useLibrarian, type IndexState } from "@/hooks/useLibrarian";
import ChatInput from "./ChatInput";
import ChatMessageView from "./ChatMessageView";
import LibrarianAvatar from "./LibrarianAvatar";
import SuggestedQuestions from "./SuggestedQuestions";

interface LibrarianPanelProps {
  doc: PDFDocumentProxy;
  bookId: string;
  onGoToPage: (page: number) => void;
  onClose: () => void;
}

function IndexingBanner({ state }: { state: Extract<IndexState, { kind: "indexing" }> }) {
  const percent = state.total > 0 ? Math.round((state.done / state.total) * 100) : 0;
  const label = state.phase === "reading" ? "Reading the pages" : "Studying the passages";
  return (
    <div className="flex flex-col gap-2 rounded border border-hl-gold/30 bg-hl-black/50 px-4 py-3" role="status" aria-live="polite">
      <p className="text-sm text-hl-text">
        {label}... <span className="text-hl-text-muted">{state.done} of {state.total}</span>
      </p>
      <div
        role="progressbar"
        aria-label="Preparing the Librarian"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 overflow-hidden rounded-full bg-hl-purple-dark"
      >
        <div className="h-full rounded-full bg-hl-gold transition-[width] duration-300" style={{ width: `${percent}%` }} />
      </div>
      <p className="text-xs text-hl-text-muted">This happens once for each document. You can keep reading meanwhile.</p>
    </div>
  );
}

function Thinking() {
  return (
    <div className="flex items-center gap-2.5" role="status" aria-live="polite" data-testid="librarian-thinking">
      <LibrarianAvatar size={34} thinking />
      <div className="flex items-center gap-2 rounded-lg border border-hl-purple bg-hl-black/60 px-3.5 py-2.5 text-sm text-hl-text-muted">
        The Librarian is consulting the shelves
        <span aria-hidden="true" className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-1.5 w-1.5 animate-pulse rounded-full bg-hl-gold-glow"
              style={{ animationDelay: `${i * 200}ms` }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}

/** The Librarian: ask questions about the open book and get answers with page references. */
export default function LibrarianPanel({ doc, bookId, onGoToPage, onClose }: LibrarianPanelProps) {
  const librarian = useLibrarian(doc, bookId);
  const { messages, indexState, asking, failure, historyLoaded } = librarian;
  const logRef = useRef<HTMLDivElement>(null);
  const ready = indexState.kind === "ready";

  // Keep the newest message in view.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages.length, asking, failure]);

  return (
    <section
      aria-label="The Librarian"
      className="flex flex-col gap-4 rounded-lg border border-hl-gold/40 bg-hl-purple-dark/90 p-4 shadow-[0_0_30px_rgba(74,26,122,0.5)] sm:p-5"
      onKeyDown={(e) => {
        if (e.key === "Escape" && (e.target as HTMLElement).tagName !== "TEXTAREA") onClose();
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <LibrarianAvatar size={46} thinking={asking} />
          <div>
            <h2 className="font-serif text-lg font-semibold text-hl-gold text-glow sm:text-xl">The Librarian</h2>
            <p className="text-xs text-hl-text-muted">Keeper of forbidden knowledge</p>
          </div>
        </div>
        <div className="flex gap-2">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={librarian.clear}
              className="rounded border border-hl-purple px-3 py-1 text-sm text-hl-text-muted transition-colors hover:text-hl-text focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
            >
              Clear chat
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-hl-purple px-3 py-1 text-sm text-hl-text-muted transition-colors hover:text-hl-text focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
          >
            Close
          </button>
        </div>
      </div>

      {indexState.kind === "loading" && (
        <p className="text-sm text-hl-text-muted" role="status">
          The Librarian is opening the document...
        </p>
      )}
      {indexState.kind === "indexing" && <IndexingBanner state={indexState} />}
      {indexState.kind === "empty" && (
        <p role="alert" className="rounded border border-hl-gold/40 bg-hl-black/50 px-4 py-3 text-sm text-hl-text">
          This document has no readable text, so the Librarian has nothing to search. Scanned PDFs are made of pictures, not text.
        </p>
      )}
      {indexState.kind === "unavailable" && (
        <p role="alert" className="rounded border border-hl-gold/40 bg-hl-black/50 px-4 py-3 text-sm text-hl-text">
          {indexState.message}
        </p>
      )}
      {indexState.kind === "error" && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded border border-red-400/50 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          <span>{indexState.message}</span>
          <button
            type="button"
            onClick={librarian.rebuild}
            className="rounded border border-red-300/60 px-3 py-1 transition-colors hover:bg-red-900/50 focus-visible:outline-2 focus-visible:outline-red-200"
          >
            Try again
          </button>
        </div>
      )}

      {(ready || indexState.kind === "indexing") && historyLoaded && (
        <div
          ref={logRef}
          role="log"
          aria-label="Conversation with the Librarian"
          aria-live="polite"
          className="flex max-h-[26rem] min-h-24 flex-col gap-3 overflow-y-auto rounded border border-hl-purple/50 bg-hl-black/30 p-3"
        >
          {messages.length === 0 && !asking && (
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-2.5">
                <LibrarianAvatar size={34} />
                <p className="rounded-lg rounded-tl-sm border border-hl-purple bg-hl-black/60 px-3.5 py-2.5 text-sm text-hl-text">
                  Greetings, seeker. I keep the pages of this document. Ask me anything, or ask for a summary, and I will search
                  them for you and tell you honestly if the answer is not written here.
                </p>
              </div>
              <SuggestedQuestions onPick={(q) => void librarian.send(q)} disabled={!ready || asking} />
            </div>
          )}

          {messages.map((message) => (
            <ChatMessageView key={message.id} message={message} onGoToPage={onGoToPage} />
          ))}

          {asking && <Thinking />}

          {failure && !asking && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded border border-red-400/50 bg-red-950/40 px-3.5 py-2.5 text-sm text-red-200">
              <span>{failure.message}</span>
              <button
                type="button"
                onClick={() => void librarian.retry()}
                className="rounded border border-red-300/60 px-3 py-1 transition-colors hover:bg-red-900/50 focus-visible:outline-2 focus-visible:outline-red-200"
              >
                Ask again
              </button>
            </div>
          )}
        </div>
      )}

      <ChatInput
        disabled={!ready || asking}
        placeholder={ready ? "Ask the Librarian about this document..." : "The Librarian is not ready yet"}
        onSend={(q) => void librarian.send(q)}
      />
    </section>
  );
}
