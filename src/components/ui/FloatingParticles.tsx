const PARTICLES = [
  { left: "5%", delay: "0s", duration: "13s", size: 3 },
  { left: "15%", delay: "4s", duration: "16s", size: 4 },
  { left: "27%", delay: "7s", duration: "12s", size: 3 },
  { left: "40%", delay: "2s", duration: "15s", size: 5 },
  { left: "55%", delay: "9s", duration: "14s", size: 3 },
  { left: "68%", delay: "5s", duration: "11s", size: 4 },
  { left: "80%", delay: "1s", duration: "17s", size: 3 },
  { left: "92%", delay: "6s", duration: "13s", size: 5 },
];

/** Decorative gold sparks drifting upward. Place inside a `relative overflow-hidden` parent. */
export default function FloatingParticles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="absolute bottom-0 rounded-full bg-hl-gold-glow opacity-0"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            animation: `rise ${p.duration} linear ${p.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}
