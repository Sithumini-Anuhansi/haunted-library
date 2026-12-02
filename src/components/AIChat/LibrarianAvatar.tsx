import { useId } from "react";

interface LibrarianAvatarProps {
  size?: number;
  /** Makes the eyes pulse while the Librarian is working on an answer. */
  thinking?: boolean;
}

/** The Librarian: a hooded keeper of the library with glowing eyes and a gold sigil. */
export default function LibrarianAvatar({ size = 40, thinking = false }: LibrarianAvatarProps) {
  const id = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="The Librarian"
      className="shrink-0 drop-shadow-[0_0_8px_rgba(201,168,76,0.45)]"
    >
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#4a1a7a" />
          <stop offset="100%" stopColor="#12061f" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx="32" cy="32" r="30" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="30" fill={`url(#${id}-bg)`} stroke="#c9a84c" strokeWidth="2" />
      <g clipPath={`url(#${id}-clip)`}>
        {/* Hood and robe */}
        <path d="M32 8c-11 0-17 10-17 24v26h34V32C49 18 43 8 32 8z" fill="#2e1050" stroke="#c9a84c" strokeWidth="1.2" />
        {/* Shadowed face */}
        <ellipse cx="32" cy="33" rx="10.5" ry="12.5" fill="#07040c" />
        {/* Glowing eyes */}
        <g
          fill="#f0c060"
          style={{
            filter: "drop-shadow(0 0 3px #f0c060)",
            animation: thinking ? "glow-pulse-eyes 1.2s ease-in-out infinite" : undefined,
          }}
        >
          <ellipse cx="27.5" cy="32" rx="2.4" ry="1.8" />
          <ellipse cx="36.5" cy="32" rx="2.4" ry="1.8" />
        </g>
        {/* Open book */}
        <path d="M20 54c4-3 8-3 12 0 4-3 8-3 12 0v6H20z" fill="#c9a84c" opacity="0.9" />
        <path d="M32 54v6" stroke="#2e1050" strokeWidth="1" />
        {/* Sigil above the hood */}
        <path d="M32 3.5l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="#f0c060" />
      </g>
    </svg>
  );
}
