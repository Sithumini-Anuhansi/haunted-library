"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useCallback, useEffect, useRef, useState } from "react";
import { AiError } from "@/lib/ai-client";
import { detectChapters } from "@/lib/chapters";
import { deleteSummary, getSummaries, saveSummary } from "@/lib/db";
import { generateSummary, SummaryError, type SummaryProgress } from "@/lib/summary-client";
import type { Chapter, PageRange, SavedSummary, SummaryMode, SummaryResult } from "@/types/summary";

export type SummaryState =
  | { status: "idle" }
  | { status: "working"; progress: SummaryProgress | null }
  | { status: "done"; result: SummaryResult; savedId: string | null }
  | { status: "error"; message: string; unavailable: boolean };

interface GenerateInput {
  mode: SummaryMode;
  range: PageRange;
  sectionLabel: string | null;
}

export function useSummarizer(doc: PDFDocumentProxy, bookId: string, bookTitle: string) {
  const [state, setState] = useState<SummaryState>({ status: "idle" });
  const [saved, setSaved] = useState<SavedSummary[]>([]);
  const [savedLoaded, setSavedLoaded] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  /** null while chapters are still being looked for. */
  const [chapters, setChapters] = useState<Chapter[] | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    let cancelled = false;
    const abort = new AbortController();
    getSummaries(bookId)
      .then((list) => {
        if (!cancelled) setSaved(list);
      })
      .catch(() => {
        if (!cancelled) setSaveError("Your saved summaries could not be loaded.");
      })
      .finally(() => {
        if (!cancelled) setSavedLoaded(true);
      });
    detectChapters(doc, abort.signal)
      .then((found) => {
        if (!cancelled) setChapters(found);
      })
      .catch(() => {
        if (!cancelled) setChapters([]);
      });
    return () => {
      cancelled = true;
      abort.abort();
    };
  }, [doc, bookId]);

  // Leaving the reader cancels a summary that is still being written.
  useEffect(() => {
    const ref = controller;
    return () => ref.current?.abort();
  }, []);

  const generate = useCallback(
    async ({ mode, range, sectionLabel }: GenerateInput) => {
      if (state.status === "working") return;
      const abort = new AbortController();
      controller.current = abort;
      setSaveError(null);
      setState({ status: "working", progress: null });
      try {
        const result = await generateSummary({
          doc,
          mode,
          range,
          sectionLabel,
          label: sectionLabel ? `${bookTitle} \u2013 ${sectionLabel}` : bookTitle,
          onProgress: (progress) => {
            if (!abort.signal.aborted) setState({ status: "working", progress });
          },
          signal: abort.signal,
        });
        if (!abort.signal.aborted) setState({ status: "done", result, savedId: null });
      } catch (error) {
        if (abort.signal.aborted) return; // The reader pressed Stop or left the page.
        // Ignore any progress report from a request that is still finishing up.
        abort.abort();
        setState({
          status: "error",
          unavailable: error instanceof AiError && error.code === "not_configured",
          message:
            error instanceof AiError || error instanceof SummaryError
              ? error.message
              : "Something went wrong while writing the summary. Please try again.",
        });
      } finally {
        if (controller.current === abort) controller.current = null;
      }
    },
    [doc, bookTitle, state.status],
  );

  const cancel = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    setState({ status: "idle" });
  }, []);

  const save = useCallback(async () => {
    if (state.status !== "done" || state.savedId) return;
    const record: SavedSummary = { ...state.result, id: crypto.randomUUID(), bookId };
    try {
      await saveSummary(record);
      setSaved((list) => [record, ...list]);
      setState({ status: "done", result: state.result, savedId: record.id });
      setSaveError(null);
    } catch {
      setSaveError("The summary could not be saved. Browser storage may be full.");
    }
  }, [state, bookId]);

  const remove = useCallback(async (id: string) => {
    try {
      await deleteSummary(id);
      setSaved((list) => list.filter((s) => s.id !== id));
      setState((s) => (s.status === "done" && s.savedId === id ? { ...s, savedId: null } : s));
      setSaveError(null);
    } catch {
      setSaveError("That summary could not be deleted.");
    }
  }, []);

  const dismiss = useCallback(() => setState({ status: "idle" }), []);

  return { state, saved, savedLoaded, saveError, chapters, generate, cancel, save, remove, dismiss };
}
