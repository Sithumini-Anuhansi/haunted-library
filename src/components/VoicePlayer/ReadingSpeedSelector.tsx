import { SPEECH_RATES, type SpeechRate } from "@/lib/speech";

interface ReadingSpeedSelectorProps {
  rate: SpeechRate;
  onChange: (rate: SpeechRate) => void;
}

export default function ReadingSpeedSelector({ rate, onChange }: ReadingSpeedSelectorProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span id="reading-speed-label" className="text-xs uppercase tracking-wider text-hl-text-muted">
        Reading speed
      </span>
      <div role="radiogroup" aria-labelledby="reading-speed-label" className="flex flex-wrap gap-1.5">
        {SPEECH_RATES.map((r) => {
          const active = r === rate;
          return (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(r)}
              className={`min-w-12 rounded border px-2.5 py-1.5 text-sm tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-hl-gold-glow ${
                active
                  ? "border-hl-gold bg-hl-purple text-hl-gold-glow shadow-[0_0_10px_rgba(198,161,91,0.4)]"
                  : "border-hl-purple text-hl-text-muted hover:border-hl-gold/60 hover:text-hl-text"
              }`}
            >
              {r}x
            </button>
          );
        })}
      </div>
    </div>
  );
}
