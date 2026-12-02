/** One carved door leaf: arched panels, iron studs and a ring handle. */
function DoorLeaf({ side }: { side: "left" | "right" }) {
  const mirror = side === "right";
  return (
    <svg viewBox="0 0 200 600" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`wood-${side}`} x1={mirror ? "1" : "0"} x2={mirror ? "0" : "1"}>
          <stop offset="0%" stopColor="#1a0f27" />
          <stop offset="70%" stopColor="#2b1a3f" />
          <stop offset="100%" stopColor="#3a2453" />
        </linearGradient>
      </defs>
      <rect width="200" height="600" fill={`url(#wood-${side})`} />
      {/* Carved panels */}
      <path d="M30 560V250c0-60 30-110 70-130 40 20 70 70 70 130v310z" fill="none" stroke="#c6a15b" strokeOpacity="0.45" strokeWidth="3" />
      <path d="M50 540V260c0-45 22-85 50-100 28 15 50 55 50 100v280z" fill="none" stroke="#9b72c8" strokeOpacity="0.35" strokeWidth="2" />
      <path d="M100 175l10 25-10 25-10-25z" fill="#c6a15b" fillOpacity="0.55" />
      {/* Iron bands and studs */}
      {[120, 330, 520].map((y) => (
        <g key={y}>
          <rect x="0" y={y} width="200" height="10" fill="#0c0714" opacity="0.7" />
          {[20, 60, 100, 140, 180].map((x) => (
            <circle key={x} cx={x} cy={y + 5} r="3" fill="#c6a15b" fillOpacity="0.6" />
          ))}
        </g>
      ))}
      {/* Ring handle on the meeting edge */}
      <circle cx={mirror ? 26 : 174} cy="360" r="13" fill="none" stroke="#c6a15b" strokeWidth="3" />
      <circle cx={mirror ? 26 : 174} cy="347" r="4" fill="#c6a15b" />
    </svg>
  );
}

/**
 * Two library doors that swing open once when the page loads, letting warm light
 * spill into the hall. Decorative only: they never capture clicks, and with
 * reduced motion they are simply shown already open.
 */
export default function LibraryDoors() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [perspective:1400px]">
      {/* Light from the open doorway */}
      <div className="absolute inset-y-0 left-1/2 w-[70%] max-w-3xl -translate-x-1/2 bg-[radial-gradient(ellipse_at_50%_45%,rgba(227,199,138,0.22),rgba(155,114,200,0.12)_45%,transparent_70%)] [animation:door-light_2.4s_ease-out_0.4s_both]" />
      <div className="absolute inset-y-0 left-0 w-1/2 origin-left [animation:door-open-left_2.2s_cubic-bezier(0.6,0.05,0.25,1)_0.35s_both] [backface-visibility:hidden]">
        <DoorLeaf side="left" />
      </div>
      <div className="absolute inset-y-0 right-0 w-1/2 origin-right [animation:door-open-right_2.2s_cubic-bezier(0.6,0.05,0.25,1)_0.35s_both] [backface-visibility:hidden]">
        <DoorLeaf side="right" />
      </div>
      {/* Stone arch framing the doorway */}
      <div className="absolute inset-x-[4%] top-[3%] h-[40%] rounded-t-[50%] border-x-2 border-t-2 border-hl-gold/20" />
    </div>
  );
}
