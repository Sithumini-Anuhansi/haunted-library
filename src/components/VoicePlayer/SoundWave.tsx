const BARS = [
  { delay: "0s", duration: "0.9s" },
  { delay: "0.15s", duration: "0.7s" },
  { delay: "0.3s", duration: "1.1s" },
  { delay: "0.05s", duration: "0.8s" },
  { delay: "0.25s", duration: "1s" },
  { delay: "0.1s", duration: "0.75s" },
  { delay: "0.2s", duration: "0.95s" },
];

/** Gold sound bars that ripple while the book is being read aloud. */
export default function SoundWave({ active }: { active: boolean }) {
  return (
    <div aria-hidden="true" data-active={active} className="flex h-8 items-center gap-1">
      {BARS.map((bar, i) => (
        <span
          key={i}
          className="h-full w-1 origin-center rounded-full bg-hl-gold-glow shadow-[0_0_8px_rgba(240,192,96,0.7)]"
          style={{
            transform: "scaleY(0.25)",
            opacity: active ? 1 : 0.4,
            animation: active ? `sound-wave ${bar.duration} ease-in-out ${bar.delay} infinite` : "none",
          }}
        />
      ))}
    </div>
  );
}
