/** An empty bookshelf lit by one candle, with a cobweb in the corner. */
export default function EmptyShelf() {
  return (
    <svg width="220" height="130" viewBox="0 0 220 130" aria-hidden="true" className="drop-shadow-[0_0_18px_rgba(155,114,200,0.25)]">
      {/* Shelf frame */}
      <rect x="10" y="10" width="200" height="110" rx="4" fill="#1a0f27" stroke="#c6a15b" strokeOpacity="0.5" />
      <rect x="10" y="62" width="200" height="6" fill="#3a2453" />
      <rect x="10" y="114" width="200" height="6" fill="#3a2453" />
      {/* A lone leaning book */}
      <g transform="rotate(-12 60 112)">
        <rect x="52" y="78" width="14" height="36" rx="1.5" fill="#47286d" stroke="#c6a15b" strokeOpacity="0.6" />
        <rect x="52" y="86" width="14" height="2" fill="#c6a15b" opacity="0.6" />
      </g>
      {/* Candle */}
      <rect x="150" y="38" width="10" height="24" rx="1.5" fill="#ece3d0" opacity="0.9" />
      <path d="M155 26c3 4 4 7 0 12-4-5-3-8 0-12z" fill="#e3c78a" className="origin-[155px_34px] [animation:candle-flicker_1.8s_ease-in-out_infinite]" />
      <circle cx="155" cy="32" r="14" fill="#e3c78a" opacity="0.12" />
      {/* Cobweb */}
      <path d="M10 10l34 0M10 10l0 34M10 10l28 28M10 10l18 32M10 10l32 18" stroke="#ab9fbd" strokeOpacity="0.4" strokeWidth="0.8" />
      <path d="M22 10q-1 11-12 12M33 10q-2 20-23 23" fill="none" stroke="#ab9fbd" strokeOpacity="0.4" strokeWidth="0.8" />
    </svg>
  );
}
