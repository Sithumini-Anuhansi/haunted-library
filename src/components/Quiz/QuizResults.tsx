"use client";

import { useState } from "react";
import { DIFFICULTY_LABEL, QUESTION_TYPE_LABEL, verdict } from "@/lib/quiz-labels";
import type { QuizAttempt } from "@/types/quiz";
import QuestionReview from "./QuestionReview";

interface QuizResultsProps {
  attempt: QuizAttempt;
  fromHistory: boolean;
  onRetry: () => void;
  onNewQuiz: () => void;
  onGoToPage: (page: number) => void;
}

const button =
  "rounded border border-hl-gold/60 bg-hl-black/60 px-4 py-2 text-sm font-medium text-hl-gold-glow transition-colors hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow";

export default function QuizResults({ attempt, fromHistory, onRetry, onNewQuiz, onGoToPage }: QuizResultsProps) {
  const [onlyMistakes, setOnlyMistakes] = useState(false);
  const wrong = attempt.questions.length - attempt.score;
  const shown = attempt.questions
    .map((question, i) => ({ question, i }))
    .filter(({ question, i }) => !onlyMistakes || attempt.answers[i] !== question.answer);

  return (
    <div className="flex flex-col gap-4 [animation:fade-up_0.4s_ease-out_both]">
      <div className="flex flex-col items-center gap-2 rounded-xl border border-hl-gold/50 bg-hl-black/50 px-4 py-6 text-center shadow-[0_0_30px_rgba(198,161,91,0.2)]" data-testid="quiz-score">
        <p className="text-xs uppercase tracking-wider text-hl-text-muted">
          {fromHistory ? "Past trial" : "Your result"} &middot; {DIFFICULTY_LABEL[attempt.difficulty]} &middot; {QUESTION_TYPE_LABEL[attempt.questionType]}
          {fromHistory && ` \u00b7 ${new Date(attempt.createdAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}`}
        </p>
        <p className="font-serif text-5xl font-bold text-hl-gold-glow text-glow" data-testid="quiz-percentage">
          {attempt.percentage}%
        </p>
        <p className="text-hl-text" data-testid="quiz-tally">
          {attempt.score} of {attempt.questions.length} correct &middot; {wrong} incorrect
        </p>
        <p className="max-w-md text-sm italic text-hl-text-muted">{verdict(attempt.percentage)}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <button type="button" className={button} onClick={onRetry}>
            Retry this quiz
          </button>
          <button type="button" className={button} onClick={onNewQuiz}>
            New quiz
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-serif text-base font-semibold text-hl-gold">Review your answers</h3>
        {wrong > 0 && (
          <label className="flex items-center gap-2 text-sm text-hl-text-muted">
            <input
              type="checkbox"
              checked={onlyMistakes}
              onChange={(e) => setOnlyMistakes(e.target.checked)}
              className="h-4 w-4 accent-[#c6a15b]"
            />
            Show only mistakes
          </label>
        )}
      </div>
      <div className="flex flex-col gap-3">
        {shown.map(({ question, i }) => (
          <QuestionReview key={question.id} question={question} number={i + 1} chosen={attempt.answers[i]} onGoToPage={onGoToPage} />
        ))}
      </div>
    </div>
  );
}
