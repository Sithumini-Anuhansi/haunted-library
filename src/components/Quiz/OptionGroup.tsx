interface OptionGroupProps<T extends string | number> {
  label: string;
  options: readonly T[];
  value: T;
  format: (option: T) => string;
  onChange: (value: T) => void;
  disabled?: boolean;
}

/** A row of mutually exclusive choices, styled as gold-edged tabs. */
export default function OptionGroup<T extends string | number>({ label, options, value, format, onChange, disabled }: OptionGroupProps<T>) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs uppercase tracking-wider text-hl-text-muted">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const active = option === value;
          return (
            <button
              key={String(option)}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => onChange(option)}
              className={`min-w-12 rounded border px-3 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-60 ${
                active
                  ? "border-hl-gold bg-hl-purple text-hl-gold-glow shadow-[0_0_10px_rgba(198,161,91,0.4)]"
                  : "border-hl-purple text-hl-text-muted hover:border-hl-gold/60 hover:text-hl-text"
              }`}
            >
              {format(option)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
