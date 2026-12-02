import { useId } from "react";

interface AvatarProps {
  size?: number;
  /** Makes the hourglass sand glow while he is writing questions. */
  thinking?: boolean;
}

/** The Examiner: a stern gold mask before a crimson hourglass. */
export default function ExaminerAvatar({ size = 40, thinking = false }: AvatarProps) {
  const id = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="The Examiner"
      className="shrink-0 drop-shadow-[0_0_8px_rgba(248,113,113,0.45)]"
    >
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#5b1427" />
          <stop offset="100%" stopColor="#12061f" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx="32" cy="32" r="30" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="30" fill={`url(#${id}-bg)`} stroke="#f87171" strokeWidth="2" />
      <g clipPath={`url(#${id}-clip)`}>
        {/* Hourglass behind */}
        <path d="M18 8h28M18 56h28M20 8c0 12 12 14 12 24S20 44 20 56M44 8c0 12-12 14-12 24s12 12 12 24" stroke="#c6a15b" strokeWidth="1.6" fill="none" opacity="0.7" />
        <path
          d="M24 50c3-4 13-4 16 0v4H24z"
          fill="#f87171"
          opacity="0.8"
          style={{ animation: thinking ? "glow-pulse-eyes 1.2s ease-in-out infinite" : undefined }}
        />
        {/* Mask */}
        <path d="M18 24c0-6 6-10 14-10s14 4 14 10c0 10-6 18-14 18s-14-8-14-18z" fill="#c6a15b" stroke="#7d6125" strokeWidth="1.2" />
        <path d="M22 26c2-2 5-2 7 0-2 2-5 2-7 0zM35 26c2-2 5-2 7 0-2 2-5 2-7 0z" fill="#12061f" />
        <circle cx="25.5" cy="26" r="1" fill="#f87171" />
        <circle cx="38.5" cy="26" r="1" fill="#f87171" />
        <path d="M27 35h10" stroke="#5a4210" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M32 14v4" stroke="#7d6125" strokeWidth="1.4" />
        {/* Quill */}
        <path d="M46 40c6-8 10-10 12-10-1 4-4 9-11 13z" fill="#e8dcc8" stroke="#c6a15b" strokeWidth="0.8" />
        <path d="M47 43l-4 5" stroke="#c6a15b" strokeWidth="1.2" />
      </g>
    </svg>
  );
}
