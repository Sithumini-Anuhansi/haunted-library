import type { QuizQuestion } from "@/types/quiz";

interface QuestionReviewProps {
  question: QuizQuestion;
  number: number;
  chosen: number | null;
  onGoToPage: (page: number) => void;
}

const LETTERS = ["A", "B", "C", "D"];

/** One answered question: what was chosen, the correct answer, why, and where in the document. */
export default function QuestionReview({ question, number, chosen, onGoToPage }: QuestionReviewProps) {
  const correct = chosen === question.answer;
  const status = chosen === null ? "Not answered" : correct ? "Correct" : "Incorrect";
  return (
    <article
      aria-label={`Question ${number}: ${status}`}
      data-testid="question-review"
      data-correct={correct}
      className={`rounded-lg border bg-hl-black/50 p-4 ${correct ? "border-emerald-400/50" : "border-red-400/50"}`}
    >
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="text-xs text-hl-text-muted">Question {number}</span>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
            correct ? "bg-emerald-500/20 text-emerald-300" : "bg-red-500/20 text-red-300"
          }`}
        >
          {status}
        </span>
      </div>
      <h4 className="font-serif text-base leading-snug text-hl-gold">{question.prompt}</h4>

      <ul className="mt-3 flex flex-col gap-1.5" aria-label="Answers">
        {question.options.map((option, i) => {
          const isAnswer = i === question.answer;
          const isChosen = i === chosen;
          return (
            <li
              key={i}
              className={`flex flex-wrap items-center gap-2 rounded border px-3 py-1.5 text-sm ${
                isAnswer
                  ? "border-emerald-400/60 bg-emerald-500/10 text-emerald-100"
                  : isChosen
                    ? "border-red-400/60 bg-red-500/10 text-red-100"
                    : "border-hl-purple/60 text-hl-text-muted"
              }`}
            >
              {question.kind === "mc" && <span className="font-semibold">{LETTERS[i]}.</span>}
              <span className="min-w-0 flex-1">{option}</span>
              {isAnswer && <span className="text-xs font-semibold text-emerald-300">Correct answer</span>}
              {isChosen && <span className={`text-xs font-semibold ${isAnswer ? "text-emerald-300" : "text-red-300"}`}>Your answer</span>}
            </li>
          );
        })}
      </ul>

      <p className="mt-3 text-sm leading-relaxed text-hl-text">
        <span className="font-semibold text-hl-gold-glow">Why: </span>
        {question.explanation}
      </p>
      <div className="mt-2 flex flex-wrap items-baseline gap-2 text-xs text-hl-text-muted">
        <button
          type="button"
          onClick={() => onGoToPage(question.page)}
          aria-label={`Go to page ${question.page}`}
          className="rounded-full border border-hl-gold/60 bg-hl-black/50 px-2.5 py-0.5 font-medium text-hl-gold-glow transition-colors hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
        >
          Page {question.page}
        </button>
        <q className="italic">{question.quote}</q>
      </div>
    </article>
  );
}
