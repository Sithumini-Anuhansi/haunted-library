"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useCallback, useEffect, useRef, useState } from "react";
import { AiError, askLibrarian, embedTexts } from "@/lib/ai-client";
import { MAX_HISTORY_CHARS, MAX_HISTORY_TURNS, MAX_PASSAGE_CHARS, MAX_QUESTION_CHARS, RETRIEVED_PASSAGES } from "@/lib/ai-limits";
import { buildBookIndex, type IndexProgress } from "@/lib/book-index";
import { chatKey, getBookIndex, getChat, saveChat } from "@/lib/db";
import { fitsInOneRequest, selectPassages } from "@/lib/retrieval";
import type { BookIndex, ChatCharacter, ChatMessage, ExplanationDetail, HistoryTurn } from "@/types/ai";

export type IndexState =
  | { kind: "loading" }
  | ({ kind: "indexing" } & IndexProgress)
  | { kind: "ready" }
  /** The book has no extractable text, for example a scanned PDF. */
  | { kind: "empty" }
  /** The server has no API key. Not worth retrying. */
  | { kind: "unavailable"; message: string }
  | { kind: "error"; message: string };

interface Failure {
  question: string;
  detail: ExplanationDetail;
  message: string;
  base: ChatMessage[];
}

const SNIPPET_CHARS = 240;

/** What the reader sees when asking the Scholar Witch for another length. */
export const LENGTH_FOLLOW_UPS = { short: "Explain that more briefly.", detailed: "Explain that in more detail." } as const;

export function isLengthFollowUp(text: string): boolean {
  return Object.values(LENGTH_FOLLOW_UPS).includes(text as (typeof LENGTH_FOLLOW_UPS)[keyof typeof LENGTH_FOLLOW_UPS]);
}

function newId(): string {
  return crypto.randomUUID();
}

function toHistory(previous: ChatMessage[]): HistoryTurn[] {
  return previous.slice(-MAX_HISTORY_TURNS).map((m) => ({
    role: m.role === "user" ? "user" : "assistant",
    content: m.content.slice(0, MAX_HISTORY_CHARS),
  }));
}

/**
 * A grounded chat about one book. The Librarian and the Scholar Witch share the
 * book's search index and the same ask route; each keeps its own conversation.
 */
export function useCharacterChat(doc: PDFDocumentProxy, bookId: string, character: ChatCharacter) {
  const key = chatKey(bookId, character);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [indexState, setIndexState] = useState<IndexState>({ kind: "loading" });
  const [index, setIndex] = useState<BookIndex | null>(null);
  const [asking, setAsking] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [attempt, setAttempt] = useState(0);
  const askController = useRef<AbortController | null>(null);

  // Load the saved conversation and the book's index, building the index on first use.
  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const [saved, existing] = await Promise.all([getChat(key), getBookIndex(bookId)]);
        if (controller.signal.aborted) return;
        setMessages(saved);
        setHistoryLoaded(true);

        let ready = existing;
        if (!ready) {
          setIndexState({ kind: "indexing", phase: "reading", done: 0, total: doc.numPages });
          ready = await buildBookIndex(
            doc,
            bookId,
            (progress) => {
              if (!controller.signal.aborted) setIndexState({ kind: "indexing", ...progress });
            },
            controller.signal,
          );
          if (controller.signal.aborted) return;
        }
        setIndex(ready);
        setIndexState(ready.chunks.length > 0 ? { kind: "ready" } : { kind: "empty" });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof AiError && error.code === "not_configured") {
          setIndexState({ kind: "unavailable", message: error.message });
        } else {
          setIndexState({
            kind: "error",
            message: error instanceof AiError ? error.message : "This document could not be studied. Please try again.",
          });
        }
      }
    })();
    return () => controller.abort();
  }, [doc, bookId, key, attempt]);

  // Leaving the reader cancels any question still in flight.
  useEffect(() => {
    const ref = askController;
    return () => ref.current?.abort();
  }, []);

  const persist = useCallback(
    (next: ChatMessage[]) => {
      saveChat(key, next).catch(() => {
        // The conversation still works for this visit if it cannot be saved.
      });
    },
    [key],
  );

  const run = useCallback(
    async (question: string, base: ChatMessage[], detail: ExplanationDetail) => {
      if (!index) return;
      const controller = new AbortController();
      askController.current = controller;
      setAsking(true);
      setFailure(null);
      try {
        // The question alone, and with the previous question for context, so follow-ups still find their topic.
        const previous = base.slice(0, -1);
        const lastQuestion = [...previous].reverse().find((m) => m.role === "user")?.content;
        const queries = [question];
        if (lastQuestion) queries.push(`${lastQuestion} ${question}`.slice(0, MAX_PASSAGE_CHARS));

        // A document that fits in one request is sent whole, so there is nothing to search.
        let searchable = index;
        let embeddings: number[][] | null = null;
        if (!fitsInOneRequest(index.chunks)) {
          embeddings = (await embedTexts(queries, controller.signal)).embeddings;
          if (embeddings[0].length !== index.dimensions) {
            // The server's embedding model changed since this book was indexed.
            setIndexState({ kind: "indexing", phase: "reading", done: 0, total: doc.numPages });
            searchable = await buildBookIndex(doc, bookId, (p) => setIndexState({ kind: "indexing", ...p }), controller.signal);
            setIndex(searchable);
            setIndexState({ kind: "ready" });
          }
        }

        const { passages: matches, scope } = selectPassages(searchable.chunks, question, embeddings, RETRIEVED_PASSAGES);
        const reply = await askLibrarian(
          {
            question,
            scope,
            character,
            detail,
            history: toHistory(previous),
            sources: matches.map((m) => ({ page: m.page, text: m.text })),
          },
          controller.signal,
        );

        const answer: ChatMessage = {
          id: newId(),
          role: "librarian",
          content: reply.answer,
          createdAt: Date.now(),
          found: reply.found,
          pages: reply.pages,
          ...(character === "witch" ? { detail } : {}),
          sources: reply.sources
            .map((n) => matches[n - 1])
            .filter(Boolean)
            .map((m) => ({ page: m.page, snippet: m.text.slice(0, SNIPPET_CHARS) })),
        };
        const next = [...base, answer];
        setMessages(next);
        persist(next);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof AiError && error.code === "not_configured") {
          setIndexState({ kind: "unavailable", message: error.message });
        }
        setFailure({
          question,
          detail,
          base,
          message: error instanceof AiError ? error.message : "Something went wrong. Please try again.",
        });
      } finally {
        if (askController.current === controller) {
          askController.current = null;
          setAsking(false);
        }
      }
    },
    [index, doc, bookId, character, persist],
  );

  const send = useCallback(
    /**
     * Sends a message. "request" is what the AI is asked when it should differ from what the
     * reader sees, so a length follow-up can name its topic for searching.
     */
    async (raw: string, detail: ExplanationDetail = "standard", request?: string) => {
      const question = raw.trim().slice(0, MAX_QUESTION_CHARS);
      const asked = (request ?? question).trim().slice(0, MAX_QUESTION_CHARS);
      if (!question || asking || indexState.kind !== "ready") return;
      const base = [...messages, { id: newId(), role: "user" as const, content: question, createdAt: Date.now() }];
      setMessages(base);
      persist(base);
      await run(asked, base, detail);
    },
    [asking, indexState.kind, messages, persist, run],
  );

  const retry = useCallback(async () => {
    if (failure && !asking) await run(failure.question, failure.base, failure.detail);
  }, [failure, asking, run]);

  const clear = useCallback(() => {
    askController.current?.abort();
    askController.current = null;
    setAsking(false);
    setFailure(null);
    setMessages([]);
    persist([]);
  }, [persist]);

  const rebuild = useCallback(() => {
    setIndexState({ kind: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { messages, historyLoaded, indexState, asking, failure, send, retry, clear, rebuild };
}

/** The Librarian's chat, unchanged for existing callers. */
export function useLibrarian(doc: PDFDocumentProxy, bookId: string) {
  return useCharacterChat(doc, bookId, "librarian");
}
