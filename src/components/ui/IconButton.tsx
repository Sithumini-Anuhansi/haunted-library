import type { ButtonHTMLAttributes } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name and tooltip. */
  label: string;
  /** Set for toggle buttons; omitted for plain actions. */
  active?: boolean;
}

export default function IconButton({
  label,
  active,
  className = "",
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`flex h-9 min-w-9 items-center justify-center gap-1.5 rounded border px-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-35 ${
        active
          ? "border-hl-gold bg-hl-purple text-hl-gold-glow shadow-[0_0_10px_rgba(201,168,76,0.4)]"
          : "border-hl-gold/50 bg-hl-black/60 text-hl-gold-glow hover:bg-hl-purple"
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export const iconProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};
