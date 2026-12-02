const BARS = [0.55, 0.8, 0.65, 1, 0.75, 0.9, 0.6, 0.95, 0.7, 0.85, 0.5];

/**
 * Gold-to-mystic sound bars that ripple outward from the centre while the book is
 * read aloud, and rest as a low glowing line when it is not.
 */
export default function SoundWave({ active }: { active: boolean }) {
  const middle = (BARS.length - 1) / 2;
  return (
    <div aria-hidden="true" data-active={active} className="relative flex h-10 items-center gap-[5px]">
      <span
        className={`absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-hl-gold/60 to-transparent transition-opacity duration-500 ${active ? "opacity-0" : "opacity-100"}`}
      />
      {BARS.map((height, i) => {
        const distance = Math.abs(i - middle);
        return (
          <span
            key={i}
            className="w-1 origin-center rounded-full bg-gradient-to-t from-hl-mystic via-hl-gold-glow to-hl-mystic shadow-[0_0_8px_rgba(227,199,138,0.6)] transition-opacity duration-500"
            style={{
              height: `${height * 100}%`,
              transform: "scaleY(0.18)",
              opacity: active ? 1 : 0.35,
              animation: active ? `sound-wave ${0.7 + (i % 4) * 0.12}s ease-in-out ${distance * 0.08}s infinite` : "none",
            }}
          />
        );
      })}
    </div>
  );
}
