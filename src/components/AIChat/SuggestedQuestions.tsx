export const SUGGESTED_QUESTIONS = [
  "Give me a short summary of this document.",
  "What are the main points?",
  "Explain the hardest idea here in simple words.",
  "What are the most important details to remember?",
];

interface SuggestedQuestionsProps {
  onPick: (question: string) => void;
  disabled: boolean;
  questions?: string[];
}

export default function SuggestedQuestions({ onPick, disabled, questions = SUGGESTED_QUESTIONS }: SuggestedQuestionsProps) {
  return (
    <div className="flex flex-col gap-2" role="group" aria-label="Suggested questions">
      <p className="text-xs uppercase tracking-wider text-hl-text-muted">Try asking</p>
      <div className="flex flex-wrap gap-2">
        {questions.map((question) => (
          <button
            key={question}
            type="button"
            disabled={disabled}
            onClick={() => onPick(question)}
            className="rounded-full border border-hl-gold/50 bg-hl-black/50 px-3 py-1.5 text-left text-sm text-hl-text transition-colors hover:border-hl-gold hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-50"
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
}
