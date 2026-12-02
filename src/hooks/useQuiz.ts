"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useCallback, useEffect, useRef, useState } from "react";
import { AiError } from "@/lib/ai-client";
import { getQuizAttempts, saveQuizAttempt } from "@/lib/db";
import { generateQuiz, QuizError, scoreQuiz, type QuizProgress } from "@/lib/quiz-client";
import type { QuizAttempt, QuizQuestion, QuizSettings } from "@/types/quiz";

export interface ActiveQuiz {
  settings: QuizSettings;
  questions: QuizQuestion[];
  notices: string[];
}

export type QuizPhase =
  | { name: "setup" }
  | { name: "generating"; progress: QuizProgress | null }
  | { name: "taking"; quiz: ActiveQuiz; index: number; answers: (number | null)[]; confirming: boolean }
  | { name: "results"; attempt: QuizAttempt; fromHistory: boolean }
  | { name: "error"; message: string; unavailable: boolean; settings: QuizSettings };

export function useQuiz(doc: PDFDocumentProxy, bookId: string, bookTitle: string) {
  const [phase, setPhase] = useState<QuizPhase>({ name: "setup" });
  const [history, setHistory] = useState<QuizAttempt[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    let cancelled = false;
    getQuizAttempts(bookId)
      .then((list) => {
        if (!cancelled) setHistory(list);
      })
      .catch(() => {
        if (!cancelled) setSaveError("Your past trials could not be loaded.");
      })
      .finally(() => {
        if (!cancelled) setHistoryLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [bookId]);

  // Leaving the reader cancels a quiz that is still being written.
  useEffect(() => {
    const ref = controller;
    return () => ref.current?.abort();
  }, []);

  const generate = useCallback(
    async (settings: QuizSettings) => {
      controller.current?.abort();
      const abort = new AbortController();
      controller.current = abort;
      setSaveError(null);
      setPhase({ name: "generating", progress: null });
      try {
        const { questions, notices } = await generateQuiz({
          doc,
          settings,
          label: bookTitle,
          onProgress: (progress) => {
            if (!abort.signal.aborted) setPhase({ name: "generating", progress });
          },
          signal: abort.signal,
        });
        if (abort.signal.aborted) return;
        setPhase({ name: "taking", quiz: { settings, questions, notices }, index: 0, answers: questions.map(() => null), confirming: false });
      } catch (error) {
        if (abort.signal.aborted) return;
        abort.abort();
        setPhase({
          name: "error",
          settings,
          unavailable: error instanceof AiError && error.code === "not_configured",
          message:
            error instanceof AiError || error instanceof QuizError
              ? error.message
              : "Something went wrong while writing the questions. Please try again.",
        });
      } finally {
        if (controller.current === abort) controller.current = null;
      }
    },
    [doc, bookTitle],
  );

  const cancel = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    setPhase({ name: "setup" });
  }, []);

  const select = useCallback((option: number) => {
    setPhase((p) => {
      if (p.name !== "taking") return p;
      const answers = [...p.answers];
      answers[p.index] = option;
      return { ...p, answers, confirming: false };
    });
  }, []);

  const goTo = useCallback((index: number) => {
    setPhase((p) => (p.name === "taking" ? { ...p, index: Math.min(Math.max(index, 0), p.quiz.questions.length - 1), confirming: false } : p));
  }, []);

  const finish = useCallback(
    async (quiz: ActiveQuiz, answers: (number | null)[]) => {
      const { score, percentage } = scoreQuiz(quiz.questions, answers);
      const attempt: QuizAttempt = {
        id: crypto.randomUUID(),
        bookId,
        createdAt: Date.now(),
        difficulty: quiz.settings.difficulty,
        questionType: quiz.settings.questionType,
        questionCount: quiz.questions.length,
        score,
        percentage,
        questions: quiz.questions,
        answers,
        notices: quiz.notices,
      };
      setPhase({ name: "results", attempt, fromHistory: false });
      try {
        await saveQuizAttempt(attempt);
        setHistory((list) => [attempt, ...list]);
      } catch {
        setSaveError("Your result could not be saved. Browser storage may be full.");
      }
    },
    [bookId],
  );

  /** Submits, asking first when some questions are still unanswered. */
  const submit = useCallback(
    (force = false) => {
      if (phase.name !== "taking") return;
      const unanswered = phase.answers.filter((a) => a === null).length;
      if (unanswered > 0 && !force) {
        setPhase({ ...phase, confirming: true });
        return;
      }
      void finish(phase.quiz, phase.answers);
    },
    [phase, finish],
  );

  const dismissConfirm = useCallback(() => {
    setPhase((p) => (p.name === "taking" ? { ...p, confirming: false } : p));
  }, []);

  /** Takes the same questions again with a clean slate. */
  const retry = useCallback((attempt: QuizAttempt) => {
    const settings: QuizSettings = {
      count: attempt.questionCount as QuizSettings["count"],
      difficulty: attempt.difficulty,
      questionType: attempt.questionType,
    };
    setSaveError(null);
    setPhase({
      name: "taking",
      quiz: { settings, questions: attempt.questions, notices: attempt.notices },
      index: 0,
      answers: attempt.questions.map(() => null),
      confirming: false,
    });
  }, []);

  const review = useCallback((attempt: QuizAttempt) => setPhase({ name: "results", attempt, fromHistory: true }), []);
  const restart = useCallback(() => setPhase({ name: "setup" }), []);

  return { phase, history, historyLoaded, saveError, generate, cancel, select, goTo, submit, dismissConfirm, retry, review, restart };
}
