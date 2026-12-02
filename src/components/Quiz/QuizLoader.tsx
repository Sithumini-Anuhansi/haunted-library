import type { QuizProgress } from "@/lib/quiz-client";

function label(progress: QuizProgress | null): string {
  if (!progress) return "Preparing the trial...";
  if (progress.phase === "reading") return `Reading the pages... ${progress.done} of ${progress.total}`;
  return progress.total > 1 ? `Writing the questions... part ${Math.min(progress.done + 1, progress.total)} of ${progress.total}` : "Writing the questions...";
}

function percent(progress: QuizProgress | null): number {
  if (!progress || progress.total === 0) return 3;
  const fraction = progress.done / progress.total;
  return Math.round(progress.phase === "reading" ? fraction * 20 : 20 + fraction * 80);
}

/** A slowly turning ring of runes around a glowing crystal. */
export default function QuizLoader({ progress, onStop }: { progress: QuizProgress | null; onStop: () => void }) {
  return (
    <div
      className="flex flex-col items-center gap-3 rounded-lg border border-hl-gold/30 bg-hl-black/40 px-4 py-6"
      role="status"
      aria-live="polite"
      data-testid="quiz-generating"
    >
      <div aria-hidden="true" className="relative h-20 w-20">
        <svg viewBox="0 0 80 80" className="absolute inset-0 h-full w-full animate-spin [animation-duration:6s]">
          <circle cx="40" cy="40" r="34" fill="none" stroke="#c6a15b" strokeWidth="1.5" strokeDasharray="4 7" opacity="0.8" />
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <text
              key={angle}
              x="40"
              y="10"
              textAnchor="middle"
              fontSize="9"
              fill="#e3c78a"
              transform={`rotate(${angle} 40 40)`}
            >
              {"\u16A0\u16B1\u16C7\u16D2\u16DF\u16A8"[angle / 60]}
            </text>
          ))}
        </svg>
        <span className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-sm bg-hl-purple shadow-[0_0_18px_rgba(227,199,138,0.8)] ring-1 ring-hl-gold [animation:glow-pulse-eyes_1.6s_ease-in-out_infinite]" />
      </div>
      <p className="text-sm text-hl-text" data-testid="quiz-progress-label">{label(progress)}</p>
      <div
        role="progressbar"
        aria-label="Quiz preparation"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent(progress)}
        className="h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-hl-purple-dark"
      >
        <div className="h-full rounded-full bg-hl-gold transition-[width] duration-500" style={{ width: `${percent(progress)}%` }} />
      </div>
      <button
        type="button"
        onClick={onStop}
        className="rounded border border-hl-purple px-4 py-1.5 text-sm text-hl-text-muted transition-colors hover:text-hl-text focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
      >
        Stop
      </button>
    </div>
  );
}
