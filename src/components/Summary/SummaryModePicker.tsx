import { MODE_INFO } from "@/lib/summary-modes";
import { SUMMARY_MODES, type SummaryMode } from "@/types/summary";

interface SummaryModePickerProps {
  value: SummaryMode;
  onChange: (mode: SummaryMode) => void;
  disabled: boolean;
}

export default function SummaryModePicker({ value, onChange, disabled }: SummaryModePickerProps) {
  return (
    <div role="radiogroup" aria-label="Kind of summary" className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 lg:grid-cols-3">
      {SUMMARY_MODES.map((mode) => {
        const active = mode === value;
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(mode)}
            className={`flex flex-col gap-0.5 rounded-lg border px-3 py-2.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-60 ${
              active
                ? "border-hl-gold bg-hl-purple text-hl-gold-glow shadow-[0_0_14px_rgba(198,161,91,0.4)]"
                : "border-hl-purple bg-hl-black/40 text-hl-text hover:border-hl-gold/60"
            }`}
          >
            <span className="text-sm font-medium">{MODE_INFO[mode].label}</span>
            <span className={`text-xs ${active ? "text-hl-text" : "text-hl-text-muted"}`}>{MODE_INFO[mode].description}</span>
          </button>
        );
      })}
    </div>
  );
}
