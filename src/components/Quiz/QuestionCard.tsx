import type { QuizQuestion } from "@/types/quiz";

interface QuestionCardProps {
  question: QuizQuestion;
  number: number;
  total: number;
  selected: number | null;
  onSelect: (option: number) => void;
}

const LETTERS = ["A", "B", "C", "D"];

/** One question on a glowing card. Changing question replays a short fade. */
export default function QuestionCard({ question, number, total, selected, onSelect }: QuestionCardProps) {
  const groupLabel = `Question ${number} of ${total}`;
  return (
    <article
      aria-label={groupLabel}
      data-testid="question-card"
      className="relative rounded-xl border border-hl-gold/50 bg-gradient-to-b from-hl-purple-dark to-hl-black p-5 shadow-[0_0_30px_rgba(155,114,200,0.25),inset_0_0_40px_rgba(155,114,200,0.18)] [animation:fade-up_0.35s_ease-out_both] sm:p-6"
    >
      <span aria-hidden="true" className="absolute left-3 top-3 h-3 w-3 border-l border-t border-hl-gold/70" />
      <span aria-hidden="true" className="absolute right-3 top-3 h-3 w-3 border-r border-t border-hl-gold/70" />
      <span aria-hidden="true" className="absolute bottom-3 left-3 h-3 w-3 border-b border-l border-hl-gold/70" />
      <span aria-hidden="true" className="absolute bottom-3 right-3 h-3 w-3 border-b border-r border-hl-gold/70" />

      <p className="mb-2 text-xs uppercase tracking-wider text-hl-text-muted">
        {question.kind === "mc" ? "Multiple choice" : "True or false"}
      </p>
      <h3 id={`${question.id}-prompt`} className="font-serif text-lg leading-snug text-hl-gold sm:text-xl">
        {question.prompt}
      </h3>

      <div role="radiogroup" aria-labelledby={`${question.id}-prompt`} className={`mt-5 grid gap-2.5 ${question.kind === "tf" ? "grid-cols-2" : ""}`}>
        {question.options.map((option, i) => {
          const active = selected === i;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(i)}
              className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-left text-[15px] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-hl-gold-glow ${
                active
                  ? "scale-[1.01] border-hl-gold bg-hl-purple text-hl-gold-glow shadow-[0_0_18px_rgba(198,161,91,0.5)]"
                  : "border-hl-purple bg-hl-black/50 text-hl-text hover:border-hl-gold/60 hover:bg-hl-purple/30"
              }`}
            >
              {question.kind === "mc" && (
                <span
                  aria-hidden="true"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                    active ? "border-hl-gold-glow bg-hl-gold text-hl-black" : "border-hl-gold/50 text-hl-gold"
                  }`}
                >
                  {LETTERS[i]}
                </span>
              )}
              <span className={question.kind === "tf" ? "w-full text-center font-medium" : ""}>{option}</span>
            </button>
          );
        })}
      </div>
    </article>
  );
}
