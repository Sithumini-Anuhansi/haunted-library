import type { PDFDocumentProxy } from "pdfjs-dist";
import { summarizeText } from "@/lib/ai-client";
import {
  SUMMARY_CONCURRENCY,
  SUMMARY_DIRECT_CHARS,
  SUMMARY_GROUP_CHARS,
  SUMMARY_MAX_GROUPS,
  SUMMARY_MERGE_BATCH_CHARS,
} from "@/lib/ai-limits";
import { getPageText } from "@/lib/pdf";
import { hasReadableText } from "@/lib/speech";
import type { PageRange, SummarizeRequest, SummaryMode, SummaryResult } from "@/types/summary";

/** The reader-facing reason a summary could not be made. */
export class SummaryError extends Error {
  constructor(
    readonly code: "no_text" | "invalid_range",
    message: string,
  ) {
    super(message);
  }
}

export interface SummaryProgress {
  phase: "reading" | "notes" | "merging" | "writing";
  done: number;
  total: number;
}

export interface Group {
  start: number;
  end: number;
  text: string;
}

interface PageText {
  page: number;
  text: string;
}

/** Splits text that is longer than `max` at whitespace. */
function splitAtWhitespace(text: string, max: number): string[] {
  const pieces: string[] = [];
  let rest = text;
  while (rest.length > max) {
    let cut = rest.lastIndexOf(" ", max);
    if (cut < max * 0.5) cut = max;
    pieces.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) pieces.push(rest);
  return pieces;
}

/**
 * Packs pages into groups of at most `max` characters, each page labelled so the
 * model can cite it. A page longer than a group is split, keeping its label.
 */
export function groupPages(pages: PageText[], max: number): Group[] {
  const groups: Group[] = [];
  let current: Group | null = null;

  const add = (page: number, text: string) => {
    const block = `[Page ${page}]\n${text}`;
    if (current && current.text.length + block.length + 2 <= max) {
      current.text += `\n\n${block}`;
      current.end = page;
    } else {
      current = { start: page, end: page, text: block };
      groups.push(current);
    }
  };

  for (const { page, text } of pages) {
    const label = `[Page ${page}]\n`.length;
    for (const piece of splitAtWhitespace(text, max - label - 2)) add(page, piece);
  }
  return groups;
}

/** Picks `count` items spread evenly from the first to the last. */
export function spreadPick<T>(items: T[], count: number): T[] {
  if (items.length <= count) return items;
  const indexes = new Set(Array.from({ length: count }, (_, i) => Math.round((i * (items.length - 1)) / (count - 1))));
  return [...indexes].map((i) => items[i]);
}

/** Packs notes into batches that each fit in one request. */
function packBatches(notes: Group[], max: number): Group[][] {
  const batches: Group[][] = [];
  let size = 0;
  for (const note of notes) {
    if (batches.length === 0 || size + note.text.length > max) {
      batches.push([]);
      size = 0;
    }
    batches[batches.length - 1].push(note);
    size += note.text.length + 2;
  }
  return batches;
}

/**
 * Runs `work` over `items` with at most `limit` in flight. If one fails, the others
 * are cancelled through the signal passed to `work`, and the first error is thrown.
 */
async function runLimited<T, R>(
  items: T[],
  limit: number,
  signal: AbortSignal,
  work: (item: T, index: number, signal: AbortSignal) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  const stop = new AbortController();
  const shared = AbortSignal.any([signal, stop.signal]);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length && !shared.aborted) {
        const i = next++;
        try {
          results[i] = await work(items[i], i, shared);
        } catch (error) {
          stop.abort();
          throw error;
        }
      }
    }),
  );
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");
  return results;
}
const sumLength = (groups: Group[]) => groups.reduce((n, g) => n + g.text.length + 2, 0);
const noteBlock = (g: Group) => `Notes for pages ${g.start}-${g.end}:\n${g.text}`;

interface Options {
  doc: PDFDocumentProxy;
  mode: SummaryMode;
  range: PageRange;
  /** Document title, and the chapter name when one was chosen. */
  label: string;
  sectionLabel: string | null;
  onProgress: (progress: SummaryProgress) => void;
  signal: AbortSignal;
}

/**
 * Summarises a page range using the same server-side AI integration as the
 * Librarian. Short text is summarised in one request. Longer text is split into
 * groups, each turned into notes, the notes are merged until they fit one
 * request, and the final summary is written from them.
 */
export async function generateSummary({ doc, mode, range, label, sectionLabel, onProgress, signal }: Options): Promise<SummaryResult> {
  if (range.start < 1 || range.end > doc.numPages || range.start > range.end) {
    throw new SummaryError("invalid_range", `Choose pages between 1 and ${doc.numPages}.`);
  }

  const pages: PageText[] = [];
  const emptyPages: number[] = [];
  const total = range.end - range.start + 1;
  for (let page = range.start; page <= range.end; page++) {
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    const text = await getPageText(doc, page);
    if (hasReadableText(text)) pages.push({ page, text });
    else emptyPages.push(page);
    if ((page - range.start) % 5 === 0 || page === range.end) onProgress({ phase: "reading", done: page - range.start + 1, total });
  }
  if (pages.length === 0) {
    throw new SummaryError(
      "no_text",
      "No text could be extracted from these pages. Scanned pages are pictures of text, so they cannot be summarised.",
    );
  }

  const base = { mode, label, range } satisfies Partial<SummarizeRequest>;
  const groups = groupPages(pages, SUMMARY_GROUP_CHARS);
  const fullText = pages.map((p) => `[Page ${p.page}]\n${p.text}`).join("\n\n");
  const notices: string[] = [];
  let coverage: SummarizeRequest["coverage"];
  let finalInput: string;
  let inputKind: SummarizeRequest["inputKind"];

  if (fullText.length <= SUMMARY_DIRECT_CHARS) {
    finalInput = fullText;
    inputKind = "text";
  } else {
    const chosen = spreadPick(groups, SUMMARY_MAX_GROUPS);
    if (chosen.length < groups.length) {
      coverage = { used: chosen.length, total: groups.length };
      notices.push(
        `This document section is long, so the summary is based on ${chosen.length} of ${groups.length} parts spread evenly across ${describe(range)}. Choose a smaller page range or a chapter for fuller coverage.`,
      );
    }

    let done = 0;
    onProgress({ phase: "notes", done, total: chosen.length });
    let notes: Group[] = await runLimited(chosen, SUMMARY_CONCURRENCY, signal, async (group, _index, workSignal) => {
      const reply = await summarizeText(
        { ...base, stage: "notes", inputKind: "text", input: group.text, range: { start: group.start, end: group.end } },
        workSignal,
      );
      onProgress({ phase: "notes", done: ++done, total: chosen.length });
      return { start: group.start, end: group.end, text: reply.text };
    });

    // Combine notes until they fit in a single request.
    while (sumLength(notes) > SUMMARY_DIRECT_CHARS) {
      const batches = packBatches(notes.map((n) => ({ ...n, text: noteBlock(n) })), SUMMARY_MERGE_BATCH_CHARS);
      if (batches.length >= notes.length) break; // Nothing more can be combined.
      let merged = 0;
      onProgress({ phase: "merging", done: merged, total: batches.length });
      notes = await runLimited(batches, SUMMARY_CONCURRENCY, signal, async (batch, _index, workSignal) => {
        const span = { start: Math.min(...batch.map((n) => n.start)), end: Math.max(...batch.map((n) => n.end)) };
        const reply = await summarizeText(
          { ...base, stage: "merge", inputKind: "notes", input: batch.map((n) => n.text).join("\n\n"), range: span },
          workSignal,
        );
        onProgress({ phase: "merging", done: ++merged, total: batches.length });
        return { ...span, text: reply.text };
      });
    }
    finalInput = notes.map(noteBlock).join("\n\n");
    inputKind = "notes";
  }

  onProgress({ phase: "writing", done: 0, total: 1 });
  const reply = await summarizeText({ ...base, stage: "final", inputKind, input: finalInput, ...(coverage ? { coverage } : {}) }, signal);

  if (emptyPages.length > 0) {
    notices.push(`No text could be extracted from ${listPages(emptyPages)}, so ${emptyPages.length === 1 ? "it is" : "they are"} not included.`);
  }
  return { mode, range, sectionLabel, text: reply.text, pages: reply.pages, notices, createdAt: Date.now() };
}

function describe(range: PageRange): string {
  return range.start === range.end ? `page ${range.start}` : `pages ${range.start}\u2013${range.end}`;
}

function listPages(pages: number[]): string {
  const shown = pages.slice(0, 8).join(", ");
  return pages.length === 1 ? `page ${shown}` : `pages ${shown}${pages.length > 8 ? ` and ${pages.length - 8} more` : ""}`;
}
