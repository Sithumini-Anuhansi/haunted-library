import { useId } from "react";

interface AvatarProps {
  size?: number;
  /** Makes the potion glow pulse while she is working. */
  thinking?: boolean;
}

/** The Scholar Witch: a pointed hat, bright eyes and a glowing potion. */
export default function ScholarWitchAvatar({ size = 40, thinking = false }: AvatarProps) {
  const id = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="The Scholar Witch"
      className="shrink-0 drop-shadow-[0_0_8px_rgba(94,234,212,0.45)]"
    >
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#1f4d4a" />
          <stop offset="100%" stopColor="#12061f" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx="32" cy="32" r="30" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="30" fill={`url(#${id}-bg)`} stroke="#5eead4" strokeWidth="2" />
      <g clipPath={`url(#${id}-clip)`}>
        {/* Robe */}
        <path d="M14 62c2-12 9-18 18-18s16 6 18 18z" fill="#3a1560" stroke="#c6a15b" strokeWidth="1" />
        {/* Face */}
        <ellipse cx="32" cy="35" rx="9" ry="10" fill="#e8dcc8" />
        <ellipse cx="28.5" cy="35" rx="1.6" ry="1.9" fill="#0f766e" />
        <ellipse cx="35.5" cy="35" rx="1.6" ry="1.9" fill="#0f766e" />
        <path d="M29 40c2 1.5 4 1.5 6 0" stroke="#7c2d12" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        {/* Hair */}
        <path d="M22 30c-2 8-1 16 2 20M42 30c2 8 1 16-2 20" stroke="#4a1a7a" strokeWidth="4" strokeLinecap="round" fill="none" />
        {/* Hat */}
        <path d="M14 29h36c-3-3-7-4-11-4L33 6c-1-1-2 0-2 1l-7 18c-4 0-8 1-10 4z" fill="#2e1050" stroke="#c6a15b" strokeWidth="1.2" />
        <path d="M24.5 23.5h15" stroke="#5eead4" strokeWidth="2" />
        <path d="M32 21.5l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z" fill="#e3c78a" />
        {/* Potion */}
        <path d="M44 48h6v3l3 6a3 3 0 0 1-3 4h-6a3 3 0 0 1-3-4l3-6z" fill="#0f766e" stroke="#c6a15b" strokeWidth="1" />
        <circle
          cx="47"
          cy="57"
          r="2.5"
          fill="#5eead4"
          style={{ filter: "drop-shadow(0 0 3px #5eead4)", animation: thinking ? "glow-pulse-eyes 1.2s ease-in-out infinite" : undefined }}
        />
      </g>
    </svg>
  );
}
