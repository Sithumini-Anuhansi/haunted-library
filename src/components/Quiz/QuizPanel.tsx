"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useState } from "react";
import { useQuiz } from "@/hooks/useQuiz";
import type { QuizSettings } from "@/types/quiz";
import QuestionCard from "./QuestionCard";
import QuizHistory from "./QuizHistory";
import QuizLoader from "./QuizLoader";
import QuizNavigation from "./QuizNavigation";
import QuizProgress from "./QuizProgress";
import QuizResults from "./QuizResults";
import QuizSetup from "./QuizSetup";

interface QuizPanelProps {
  doc: PDFDocumentProxy;
  bookId: string;
  bookTitle: string;
  onGoToPage: (page: number) => void;
  onClose: () => void;
}

/** The Trial of Knowledge: a quiz written from the open document. */
export default function QuizPanel({ doc, bookId, bookTitle, onGoToPage, onClose }: QuizPanelProps) {
  const quiz = useQuiz(doc, bookId, bookTitle);
  const { phase } = quiz;
  const [settings, setSettings] = useState<QuizSettings>({ count: 10, difficulty: "medium", questionType: "mixed" });

  return (
    <section
      aria-label="Trial of Knowledge"
      className="flex flex-col gap-5 rounded-lg border border-hl-gold/40 bg-hl-purple-dark/90 p-4 shadow-[0_0_30px_rgba(155,114,200,0.2)] sm:p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-lg font-semibold text-hl-gold text-glow sm:text-xl">Trial of Knowledge</h2>
          <p className="text-xs text-hl-text-muted">Prove what you have learned from these pages</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded border border-hl-purple px-3 py-1 text-sm text-hl-text-muted transition-colors hover:text-hl-text focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
        >
          Close
        </button>
      </div>

      {phase.name === "setup" && <QuizSetup settings={settings} onChange={setSettings} onBegin={() => void quiz.generate(settings)} />}

      {phase.name === "generating" && <QuizLoader progress={phase.progress} onStop={quiz.cancel} />}

      {phase.name === "error" && (
        <div
          role="alert"
          className={`flex flex-wrap items-center justify-between gap-3 rounded border px-4 py-3 text-sm ${
            phase.unavailable ? "border-hl-gold/40 bg-hl-black/50 text-hl-text" : "border-red-400/50 bg-red-950/40 text-red-200"
          }`}
        >
          <span>{phase.message}</span>
          <span className="flex gap-2">
            {!phase.unavailable && (
              <button
                type="button"
                onClick={() => void quiz.generate(phase.settings)}
                className="rounded border border-red-300/60 px-3 py-1 transition-colors hover:bg-red-900/50 focus-visible:outline-2 focus-visible:outline-red-200"
              >
                Try again
              </button>
            )}
            <button
              type="button"
              onClick={quiz.restart}
              className="rounded border border-hl-purple px-3 py-1 text-hl-text transition-colors hover:border-hl-gold/60 focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
            >
              Change settings
            </button>
          </span>
        </div>
      )}

      {phase.name === "taking" && (
        <div className="flex flex-col gap-4">
          {phase.quiz.notices.map((n, i) => (
            <p key={i} role="note" className="rounded border border-hl-gold/30 bg-hl-black/40 px-3 py-2 text-xs text-hl-text-muted">
              {n}
            </p>
          ))}
          <QuizProgress index={phase.index} answers={phase.answers} onJump={quiz.goTo} />
          <QuestionCard
            key={phase.quiz.questions[phase.index].id}
            question={phase.quiz.questions[phase.index]}
            number={phase.index + 1}
            total={phase.quiz.questions.length}
            selected={phase.answers[phase.index]}
            onSelect={quiz.select}
          />
          <QuizNavigation
            index={phase.index}
            total={phase.quiz.questions.length}
            unanswered={phase.answers.filter((a) => a === null).length}
            confirming={phase.confirming}
            onPrevious={() => quiz.goTo(phase.index - 1)}
            onNext={() => quiz.goTo(phase.index + 1)}
            onSubmit={() => quiz.submit()}
            onConfirmSubmit={() => quiz.submit(true)}
            onCancelSubmit={quiz.dismissConfirm}
          />
        </div>
      )}

      {phase.name === "results" && (
        <QuizResults
          attempt={phase.attempt}
          fromHistory={phase.fromHistory}
          onRetry={() => quiz.retry(phase.attempt)}
          onNewQuiz={quiz.restart}
          onGoToPage={onGoToPage}
        />
      )}

      {quiz.saveError && (
        <p role="alert" className="rounded border border-red-400/50 bg-red-950/40 px-4 py-2 text-sm text-red-200">
          {quiz.saveError}
        </p>
      )}

      {phase.name !== "taking" && phase.name !== "generating" && (
        <QuizHistory attempts={quiz.history} loaded={quiz.historyLoaded} onReview={quiz.review} />
      )}
    </section>
  );
}
