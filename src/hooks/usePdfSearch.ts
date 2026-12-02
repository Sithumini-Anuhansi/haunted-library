"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useState } from "react";
import { getPageText } from "@/lib/pdf";

export const MIN_QUERY_LENGTH = 2;
const MAX_RESULTS = 300;
const DEBOUNCE_MS = 300;

export interface SearchResult {
  page: number;
  /** Number of matches on the page. */
  count: number;
  snippet: string;
}

interface SearchState {
  query: string;
  results: SearchResult[];
  scanned: number;
  done: boolean;
}

const EMPTY: SearchState = { query: "", results: [], scanned: 0, done: false };

function findMatches(text: string, query: string): SearchResult | null {
  const lower = text.toLowerCase();
  let count = 0;
  let first = -1;
  for (let i = lower.indexOf(query); i !== -1; i = lower.indexOf(query, i + query.length)) {
    if (first === -1) first = i;
    count++;
  }
  if (first === -1) return null;
  const start = Math.max(0, first - 30);
  const end = Math.min(text.length, first + query.length + 40);
  const snippet = `${start > 0 ? "..." : ""}${text.slice(start, end)}${end < text.length ? "..." : ""}`;
  return { page: 0, count, snippet };
}

/** Case-insensitive full-document text search, scanning pages one at a time. */
export function usePdfSearch(doc: PDFDocumentProxy | null, rawQuery: string) {
  const query = rawQuery.trim().toLowerCase();
  const active = doc !== null && query.length >= MIN_QUERY_LENGTH;
  const [state, setState] = useState<SearchState>(EMPTY);

  useEffect(() => {
    if (!doc || !active) return;
    let cancelled = false;

    const timer = setTimeout(async () => {
      const results: SearchResult[] = [];
      try {
        for (let p = 1; p <= doc.numPages; p++) {
          if (cancelled) return;
          const match = findMatches(await getPageText(doc, p), query);
          if (match && results.length < MAX_RESULTS) results.push({ ...match, page: p });
          if (p % 10 === 0 && !cancelled) {
            setState({ query, results: [...results], scanned: p, done: false });
          }
        }
      } catch {
        // A page that cannot be read is skipped; partial results still show.
      }
      if (!cancelled) setState({ query, results, scanned: doc.numPages, done: true });
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [doc, query, active]);

  // Results from an older query are never shown for the current one.
  const current = active && state.query === query ? state : EMPTY;
  return {
    active,
    query: active ? query : "",
    results: current.results,
    scanned: current.scanned,
    total: doc?.numPages ?? 0,
    searching: active && !current.done,
  };
}
