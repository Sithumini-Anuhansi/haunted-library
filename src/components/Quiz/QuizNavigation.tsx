interface QuizNavigationProps {
  index: number;
  total: number;
  unanswered: number;
  confirming: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: () => void;
  onConfirmSubmit: () => void;
  onCancelSubmit: () => void;
}

const button =
  "rounded border border-hl-gold/60 bg-hl-black/60 px-4 py-2 text-sm font-medium text-hl-gold-glow transition-colors hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-hl-black/60";

export default function QuizNavigation(props: QuizNavigationProps) {
  const last = props.index === props.total - 1;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className={button} onClick={props.onPrevious} disabled={props.index === 0}>
          Previous
        </button>
        <div className="flex gap-2">
          {!last && (
            <button type="button" className={button} onClick={props.onNext}>
              Next
            </button>
          )}
          <button
            type="button"
            onClick={props.onSubmit}
            className={`rounded border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-hl-gold-glow ${
              last || props.unanswered === 0
                ? "border-hl-gold bg-hl-purple text-hl-gold-glow shadow-[0_0_14px_rgba(198,161,91,0.45)] hover:bg-hl-purple/80"
                : "border-hl-purple text-hl-text hover:border-hl-gold/60"
            }`}
          >
            Submit quiz
          </button>
        </div>
      </div>

      {props.confirming && (
        <div
          role="alertdialog"
          aria-label="Submit an unfinished quiz?"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-hl-gold/50 bg-hl-black/70 px-4 py-3 text-sm text-hl-text [animation:fade-up_0.25s_ease-out_both]"
        >
          <span>
            {props.unanswered === 1 ? "1 question is" : `${props.unanswered} questions are`} still unanswered and will be marked wrong. Submit
            anyway?
          </span>
          <span className="flex gap-2">
            <button type="button" autoFocus className={button} onClick={props.onCancelSubmit}>
              Keep answering
            </button>
            <button type="button" className={`${button} border-hl-gold`} onClick={props.onConfirmSubmit}>
              Submit anyway
            </button>
          </span>
        </div>
      )}
    </div>
  );
}
