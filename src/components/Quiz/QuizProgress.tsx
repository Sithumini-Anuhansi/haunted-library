interface QuizProgressProps {
  index: number;
  answers: (number | null)[];
  onJump: (index: number) => void;
}

/** "Question 3 of 10", how many are answered, and a row of dots to jump to any question. */
export default function QuizProgress({ index, answers, onJump }: QuizProgressProps) {
  const answered = answers.filter((a) => a !== null).length;
  const total = answers.length;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="text-hl-text" data-testid="quiz-position">
          Question <span className="text-hl-gold-glow">{index + 1}</span> of {total}
        </span>
        <span className="text-xs text-hl-text-muted" data-testid="quiz-answered">
          {answered} of {total} answered
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Questions answered"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answered}
        className="h-1.5 overflow-hidden rounded-full bg-hl-purple-dark"
      >
        <div className="h-full rounded-full bg-hl-gold transition-[width] duration-300" style={{ width: `${(answered / total) * 100}%` }} />
      </div>
      <ol className="flex flex-wrap gap-1.5" aria-label="Jump to a question">
        {answers.map((answer, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => onJump(i)}
              aria-label={`Question ${i + 1}${answer === null ? ", not answered" : ", answered"}`}
              aria-current={i === index ? "step" : undefined}
              className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs transition-all focus-visible:outline-2 focus-visible:outline-hl-gold-glow ${
                i === index
                  ? "scale-110 border-hl-gold-glow bg-hl-purple text-hl-gold-glow shadow-[0_0_10px_rgba(227,199,138,0.6)]"
                  : answer !== null
                    ? "border-hl-gold/70 bg-hl-gold/25 text-hl-gold-glow"
                    : "border-hl-purple text-hl-text-muted hover:border-hl-gold/50"
              }`}
            >
              {i + 1}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
