import { DIFFICULTY_LABEL, QUESTION_TYPE_LABEL } from "@/lib/quiz-labels";
import type { QuizAttempt } from "@/types/quiz";

interface QuizHistoryProps {
  attempts: QuizAttempt[];
  loaded: boolean;
  onReview: (attempt: QuizAttempt) => void;
}

export default function QuizHistory({ attempts, loaded, onReview }: QuizHistoryProps) {
  return (
    <section aria-labelledby="quiz-history-heading" className="flex flex-col gap-2">
      <h3 id="quiz-history-heading" className="flex items-baseline gap-2 font-serif text-base font-semibold text-hl-gold">
        Past trials
        <span className="text-xs font-normal text-hl-text-muted">{attempts.length}</span>
      </h3>
      {!loaded ? (
        <p className="text-sm text-hl-text-muted">Opening the records...</p>
      ) : attempts.length === 0 ? (
        <p className="text-sm text-hl-text-muted">No trials taken yet. Your scores will be recorded here.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {attempts.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => onReview(a)}
                className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-hl-purple/70 bg-hl-black/40 px-3 py-2.5 text-left text-sm transition-colors hover:border-hl-gold/60 hover:bg-hl-purple/40 focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
              >
                <span className="w-14 font-serif text-lg font-semibold text-hl-gold-glow">{a.percentage}%</span>
                <span className="text-hl-text">
                  {a.score} of {a.questionCount}
                </span>
                <span className="text-hl-text-muted">
                  {DIFFICULTY_LABEL[a.difficulty]} &middot; {QUESTION_TYPE_LABEL[a.questionType]}
                </span>
                <span className="ml-auto text-xs text-hl-text-muted">
                  {new Date(a.createdAt).toLocaleString("en", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })}
                  <span className="ml-2 text-hl-gold-glow">Review</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
