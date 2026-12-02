"use client";

import { useState } from "react";
import { MODE_INFO, describeRange } from "@/lib/summary-modes";
import {
  copyText,
  downloadTextFile,
  exportFileName,
  markdownToPlainText,
  toMarkdownDocument,
  toPlainTextDocument,
} from "@/lib/summary-format";
import type { SummaryResult } from "@/types/summary";
import MarkdownText from "./MarkdownText";

interface SummaryCardProps {
  summary: SummaryResult;
  bookTitle: string;
  /** Present for a generated summary that can still be saved. */
  onSave?: () => void;
  saved: boolean;
  /** Present for a summary that is stored and can be deleted. */
  onDelete?: () => void;
  onGoToPage: (page: number) => void;
}

const action =
  "rounded border border-[#8a6d2a]/70 bg-[#f3e6c4] px-3 py-1.5 text-sm font-medium text-[#4a350d] transition-colors hover:bg-[#e6d19a] focus-visible:outline-2 focus-visible:outline-[#4a350d] disabled:cursor-default disabled:opacity-60 disabled:hover:bg-[#f3e6c4]";

/** A parchment scroll holding one summary, with copy, download, save and delete. */
export default function SummaryCard({ summary, bookTitle, onSave, saved, onDelete, onGoToPage }: SummaryCardProps) {
  const [copied, setCopied] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const section = summary.sectionLabel ? ` \u2013 ${summary.sectionLabel}` : "";

  async function copy() {
    const ok = await copyText(markdownToPlainText(summary.text));
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 2000);
  }

  return (
    <article
      aria-label={`${MODE_INFO[summary.mode].label}${section}`}
      className="relative mx-2 my-3 rounded-sm bg-hl-parchment px-4 pb-4 pt-6 shadow-[0_0_28px_rgba(198,161,91,0.3),inset_0_0_50px_rgba(110,75,25,0.35)] sm:px-6"
    >
      {/* Rolled ends of the scroll */}
      <span aria-hidden="true" className="absolute -top-2.5 left-[-10px] right-[-10px] h-4 rounded-full bg-gradient-to-b from-[#e8c971] via-[#c6a15b] to-[#7d6125] shadow-[0_2px_6px_rgba(0,0,0,0.5)]" />
      <span aria-hidden="true" className="absolute -bottom-2.5 left-[-10px] right-[-10px] h-4 rounded-full bg-gradient-to-b from-[#e8c971] via-[#c6a15b] to-[#7d6125] shadow-[0_2px_6px_rgba(0,0,0,0.5)]" />

      <header className="mb-3 border-b border-[#8a6d2a]/40 pb-2.5">
        <h3 className="font-serif text-lg font-bold text-[#3b2a0e]">
          {MODE_INFO[summary.mode].label}
          {section && <span className="font-semibold">{section}</span>}
        </h3>
        <p className="mt-0.5 text-xs text-[#6b5322]" data-testid="summary-meta">
          {describeRange(summary.range)} &middot;{" "}
          {new Date(summary.createdAt).toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" })}
        </p>
      </header>

      {summary.notices.map((notice, i) => (
        <p key={i} role="note" className="mb-3 rounded border border-[#8a6d2a]/50 bg-[#c6a15b]/20 px-3 py-2 text-xs leading-relaxed text-[#4a350d]">
          {notice}
        </p>
      ))}

      <MarkdownText text={summary.text} onGoToPage={onGoToPage} />

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#8a6d2a]/40 pt-3">
        {onSave && (
          <button type="button" className={action} onClick={onSave} disabled={saved}>
            {saved ? "Saved" : "Save"}
          </button>
        )}
        <button type="button" className={action} onClick={() => void copy()}>
          {copied ? "Copied" : "Copy"}
        </button>
        <button
          type="button"
          className={action}
          onClick={() => downloadTextFile(exportFileName(summary, bookTitle, "md"), toMarkdownDocument(summary, bookTitle), "text/markdown")}
        >
          Download .md
        </button>
        <button
          type="button"
          className={action}
          onClick={() => downloadTextFile(exportFileName(summary, bookTitle, "txt"), toPlainTextDocument(summary, bookTitle), "text/plain")}
        >
          Download .txt
        </button>
        {onDelete &&
          (confirmingDelete ? (
            <span className="ml-auto flex items-center gap-2 text-sm text-[#4a350d]">
              Delete this summary?
              <button type="button" className={`${action} border-red-800/70 text-red-900`} onClick={onDelete}>
                Yes, delete
              </button>
              <button type="button" className={action} onClick={() => setConfirmingDelete(false)}>
                Keep
              </button>
            </span>
          ) : (
            <button type="button" className={`${action} ml-auto`} onClick={() => setConfirmingDelete(true)}>
              Delete
            </button>
          ))}
      </div>
    </article>
  );
}
