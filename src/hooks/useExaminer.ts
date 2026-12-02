"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useCallback, useEffect, useRef, useState } from "react";
import { AiError } from "@/lib/ai-client";
import { generateQuiz, QuizError, type QuizProgress } from "@/lib/quiz-client";
import { DIFFICULTY_LABEL } from "@/lib/quiz-labels";
import type { QuizQuestion, QuizSettings } from "@/types/quiz";

export type ExaminerEntry =
  | { id: string; from: "examiner"; kind: "text"; text: string }
  | { id: string; from: "examiner"; kind: "question"; number: number; total: number; question: QuizQuestion }
  | { id: string; from: "examiner"; kind: "hint"; text: string }
  | { id: string; from: "user"; kind: "answer"; text: string }
  | { id: string; from: "examiner"; kind: "feedback"; correct: boolean; question: QuizQuestion; chosen: number }
  | { id: string; from: "examiner"; kind: "summary"; score: number; total: number };

export type ExaminerStatus =
  | { name: "idle" }
  | { name: "generating"; progress: QuizProgress | null }
  | { name: "active" }
  | { name: "finished" }
  | { name: "error"; message: string; unavailable: boolean };

export const MAX_HINTS = 2;

const newId = () => crypto.randomUUID();

/**
 * Hints come from the question's verified source page and quote, so they never
 * add anything the document does not say. The second hint removes two wrong
 * options for multiple choice, or points to the exact sentence for true/false.
 */
export function buildHint(question: QuizQuestion, level: number): { text: string; eliminate: number[] } {
  if (level === 1) return { text: `Look at page ${question.page}. The answer is written there.`, eliminate: [] };
  if (question.kind === "mc") {
    const wrong = question.options.map((_, i) => i).filter((i) => i !== question.answer).slice(0, 2);
    return { text: "Two of the wrong answers have faded away. Choose between the two that remain.", eliminate: wrong };
  }
  const opening = question.quote.split(/\s+/).slice(0, 6).join(" ");
  return { text: `On page ${question.page}, find the sentence that begins "${opening}..." and compare it with the statement.`, eliminate: [] };
}

/** The Examiner: practice questions from the shared quiz pipeline, asked one at a time. */
export function useExaminer(doc: PDFDocumentProxy, bookTitle: string) {
  const [status, setStatus] = useState<ExaminerStatus>({ name: "idle" });
  const [entries, setEntries] = useState<ExaminerEntry[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [hints, setHints] = useState(0);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [settings, setSettings] = useState<QuizSettings | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    const ref = controller;
    return () => ref.current?.abort();
  }, []);

  const ask = useCallback((list: QuizQuestion[], i: number) => {
    setIndex(i);
    setAnswered(false);
    setHints(0);
    setEliminated([]);
    setEntries((e) => [...e, { id: newId(), from: "examiner", kind: "question", number: i + 1, total: list.length, question: list[i] }]);
  }, []);

  const start = useCallback(
    async (round: QuizSettings) => {
      controller.current?.abort();
      const abort = new AbortController();
      controller.current = abort;
      setSettings(round);
      setEntries([]);
      setScore(0);
      setStatus({ name: "generating", progress: null });
      try {
        const { questions: list, notices } = await generateQuiz({
          doc,
          settings: round,
          label: bookTitle,
          onProgress: (progress) => {
            if (!abort.signal.aborted) setStatus({ name: "generating", progress });
          },
          signal: abort.signal,
        });
        if (abort.signal.aborted) return;
        setQuestions(list);
        const intro = `Very well. ${list.length} ${DIFFICULTY_LABEL[round.difficulty].toLowerCase()} ${list.length === 1 ? "question" : "questions"} from these pages. Answer each one, and ask for a hint if the words escape you.`;
        setEntries([
          { id: newId(), from: "examiner", kind: "text", text: intro },
          ...notices.map((text) => ({ id: newId(), from: "examiner" as const, kind: "text" as const, text })),
        ]);
        setStatus({ name: "active" });
        ask(list, 0);
      } catch (error) {
        if (abort.signal.aborted) return;
        abort.abort();
        setStatus({
          name: "error",
          unavailable: error instanceof AiError && error.code === "not_configured",
          message:
            error instanceof AiError || error instanceof QuizError
              ? error.message
              : "Something went wrong while preparing the questions. Please try again.",
        });
      } finally {
        if (controller.current === abort) controller.current = null;
      }
    },
    [doc, bookTitle, ask],
  );

  const answer = useCallback(
    (option: number) => {
      if (status.name !== "active" || answered) return;
      const question = questions[index];
      const correct = option === question.answer;
      const total = score + (correct ? 1 : 0);
      setAnswered(true);
      setScore(total);
      setEntries((e) => {
        const next: ExaminerEntry[] = [
          ...e,
          { id: newId(), from: "user", kind: "answer", text: question.options[option] },
          { id: newId(), from: "examiner", kind: "feedback", correct, question, chosen: option },
        ];
        if (index === questions.length - 1) next.push({ id: newId(), from: "examiner", kind: "summary", score: total, total: questions.length });
        return next;
      });
      if (index === questions.length - 1) setStatus({ name: "finished" });
    },
    [status.name, answered, questions, index, score],
  );

  const hint = useCallback(() => {
    if (status.name !== "active" || answered || hints >= MAX_HINTS) return;
    const level = hints + 1;
    const { text, eliminate } = buildHint(questions[index], level);
    setHints(level);
    setEliminated((current) => [...new Set([...current, ...eliminate])]);
    setEntries((e) => [...e, { id: newId(), from: "examiner", kind: "hint", text }]);
  }, [status.name, answered, hints, questions, index]);

  const next = useCallback(() => {
    if (status.name !== "active" || !answered || index >= questions.length - 1) return;
    ask(questions, index + 1);
  }, [status.name, answered, index, questions, ask]);

  const cancel = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    setStatus({ name: "idle" });
  }, []);

  const reset = useCallback(() => {
    setEntries([]);
    setQuestions([]);
    setStatus({ name: "idle" });
  }, []);

  return {
    status,
    entries,
    current: questions[index] as QuizQuestion | undefined,
    index,
    total: questions.length,
    answered,
    hints,
    eliminated,
    score,
    settings,
    start,
    answer,
    hint,
    next,
    cancel,
    reset,
  };
}
