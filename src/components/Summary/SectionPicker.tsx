"use client";

import { useId } from "react";
import { describeRange } from "@/lib/summary-modes";
import type { Chapter, PageRange, SummaryMode } from "@/types/summary";

export type SectionSelection =
  | { kind: "all" }
  | { kind: "chapter"; chapterId: string }
  | { kind: "custom"; start: string; end: string };

export type ResolvedSection = { ok: true; range: PageRange; label: string | null } | { ok: false; error: string };

/** The selection to use when the reader has not chosen one for Chapter-wise mode yet. */
export function defaultChapterSelection(chapters: Chapter[] | null, numPages: number): SectionSelection {
  return chapters && chapters.length > 0
    ? { kind: "chapter", chapterId: chapters[0].id }
    : { kind: "custom", start: "1", end: String(Math.min(numPages, 10)) };
}

export function resolveSection(selection: SectionSelection, chapters: Chapter[] | null, numPages: number): ResolvedSection {
  if (selection.kind === "all") return { ok: true, range: { start: 1, end: numPages }, label: null };
  if (selection.kind === "chapter") {
    const chapter = chapters?.find((c) => c.id === selection.chapterId);
    return chapter
      ? { ok: true, range: { start: chapter.startPage, end: chapter.endPage }, label: chapter.title }
      : { ok: false, error: "That chapter could not be found." };
  }
  const start = Number(selection.start);
  const end = Number(selection.end);
  if (!Number.isInteger(start) || !Number.isInteger(end)) return { ok: false, error: "Enter whole page numbers." };
  if (start < 1 || end > numPages) return { ok: false, error: `Pages must be between 1 and ${numPages}.` };
  if (start > end) return { ok: false, error: "The first page must not be after the last page." };
  return { ok: true, range: { start, end }, label: null };
}

interface SectionPickerProps {
  mode: SummaryMode;
  selection: SectionSelection;
  chapters: Chapter[] | null;
  numPages: number;
  disabled: boolean;
  onChange: (selection: SectionSelection) => void;
}

const field =
  "rounded border border-hl-purple bg-hl-black/70 px-2.5 py-2 text-sm text-hl-text focus:border-hl-gold focus:outline-none focus:ring-2 focus:ring-hl-gold/40 disabled:opacity-60";

export default function SectionPicker({ mode, selection, chapters, numPages, disabled, onChange }: SectionPickerProps) {
  const id = useId();
  const resolved = resolveSection(selection, chapters, numPages);
  const value = selection.kind === "chapter" ? `chapter:${selection.chapterId}` : selection.kind;
  const wholeAllowed = mode !== "chapters";

  function pick(next: string) {
    if (next === "all") onChange({ kind: "all" });
    else if (next === "custom") {
      onChange({
        kind: "custom",
        start: resolved.ok ? String(resolved.range.start) : "1",
        end: resolved.ok ? String(resolved.range.end) : String(Math.min(numPages, 10)),
      });
    } else onChange({ kind: "chapter", chapterId: next.slice("chapter:".length) });
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`${id}-section`} className="text-xs uppercase tracking-wider text-hl-text-muted">
        Section to summarise
      </label>
      <select id={`${id}-section`} value={value} disabled={disabled} onChange={(e) => pick(e.target.value)} className={field}>
        {wholeAllowed && <option value="all">Whole document (pages 1{"\u2013"}{numPages})</option>}
        {chapters?.map((c) => (
          <option key={c.id} value={`chapter:${c.id}`}>
            {c.title} ({describeRange({ start: c.startPage, end: c.endPage })})
          </option>
        ))}
        <option value="custom">Choose pages...</option>
      </select>

      {selection.kind === "custom" && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-hl-text-muted">
          <label htmlFor={`${id}-from`}>From page</label>
          <input
            id={`${id}-from`}
            type="number"
            min={1}
            max={numPages}
            value={selection.start}
            disabled={disabled}
            onChange={(e) => onChange({ ...selection, start: e.target.value })}
            className={`${field} w-20`}
          />
          <label htmlFor={`${id}-to`}>to</label>
          <input
            id={`${id}-to`}
            type="number"
            min={1}
            max={numPages}
            value={selection.end}
            disabled={disabled}
            onChange={(e) => onChange({ ...selection, end: e.target.value })}
            className={`${field} w-20`}
          />
          <span>of {numPages}</span>
        </div>
      )}

      {chapters === null ? (
        <p className="text-xs text-hl-text-muted" role="status">Looking for chapters...</p>
      ) : chapters.length === 0 && mode === "chapters" ? (
        <p className="text-xs text-hl-text-muted">No chapters were found in this document, so choose a page range.</p>
      ) : chapters.length > 0 && mode === "chapters" ? (
        <p className="text-xs text-hl-text-muted">
          A chapter can start part-way down a page, so neighbouring chapters may share a page. Adjust the pages if you need to.
        </p>
      ) : null}

      {resolved.ok ? (
        <p className="text-xs text-hl-text-muted" data-testid="section-range">
          Will summarise {describeRange(resolved.range)}.
        </p>
      ) : (
        <p role="alert" className="text-xs text-red-300">{resolved.error}</p>
      )}
    </div>
  );
}
