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
      className={`flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-md border px-2 text-sm transition-all duration-200 hover:-translate-y-px pointer-coarse:h-11 pointer-coarse:min-w-11 focus-visible:outline-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-35 ${
        active
          ? "border-hl-gold bg-hl-purple text-hl-gold-glow shadow-[0_0_14px_rgba(198,161,91,0.5)]"
          : "border-hl-gold/40 bg-hl-black/60 text-hl-gold-glow hover:border-hl-gold hover:bg-hl-purple hover:shadow-[0_0_12px_rgba(198,161,91,0.35)]"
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
