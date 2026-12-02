"use client";

import { useState } from "react";
import { MODE_INFO, describeRange } from "@/lib/summary-modes";
import type { SavedSummary } from "@/types/summary";
import SummaryCard from "./SummaryCard";

interface SavedSummariesProps {
  summaries: SavedSummary[];
  loaded: boolean;
  bookTitle: string;
  onDelete: (id: string) => void;
  onGoToPage: (page: number) => void;
}

export default function SavedSummaries({ summaries, loaded, bookTitle, onDelete, onGoToPage }: SavedSummariesProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section aria-labelledby="saved-summaries-heading" className="flex flex-col gap-2">
      <h3 id="saved-summaries-heading" className="flex items-baseline gap-2 font-serif text-base font-semibold text-hl-gold">
        Saved summaries
        <span className="text-xs font-normal text-hl-text-muted">{summaries.length}</span>
      </h3>

      {!loaded ? (
        <p className="text-sm text-hl-text-muted">Opening the archive...</p>
      ) : summaries.length === 0 ? (
        <p className="text-sm text-hl-text-muted">Nothing saved yet. Save a summary and it will wait here for you.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {summaries.map((s) => {
            const open = openId === s.id;
            return (
              <li key={s.id} className="rounded-lg border border-hl-purple/70 bg-hl-black/40">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : s.id)}
                  className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-hl-purple/40 focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
                >
                  <span className="min-w-0 text-sm text-hl-text">
                    <span className="font-medium text-hl-gold-glow">{MODE_INFO[s.mode].label}</span>
                    {s.sectionLabel && <span> &ndash; {s.sectionLabel}</span>}
                  </span>
                  <span className="text-xs text-hl-text-muted">
                    {describeRange(s.range)} &middot; {new Date(s.createdAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                    <span className="ml-2 text-hl-gold-glow">{open ? "Hide" : "View"}</span>
                  </span>
                </button>
                {open && (
                  <div className="px-2 pb-2">
                    <SummaryCard summary={s} bookTitle={bookTitle} saved onDelete={() => onDelete(s.id)} onGoToPage={onGoToPage} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
