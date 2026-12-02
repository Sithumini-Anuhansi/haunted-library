import Link from "next/link";

const SPARKS = [
  { left: "8%", delay: "0s", duration: "11s", size: 4 },
  { left: "20%", delay: "3s", duration: "14s", size: 3 },
  { left: "33%", delay: "6s", duration: "12s", size: 5 },
  { left: "47%", delay: "1.5s", duration: "15s", size: 3 },
  { left: "60%", delay: "4.5s", duration: "10s", size: 4 },
  { left: "72%", delay: "8s", duration: "13s", size: 5 },
  { left: "85%", delay: "2s", duration: "12s", size: 3 },
  { left: "93%", delay: "7s", duration: "16s", size: 4 },
];

const BOOKS = [
  { h: 70, color: "#4a1a7a" },
  { h: 90, color: "#2e1050" },
  { h: 60, color: "#6b2a9a" },
  { h: 80, color: "#3a1560" },
  { h: 100, color: "#4a1a7a" },
  { h: 65, color: "#2e1050" },
];

function Candle({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute flex flex-col items-center ${className}`}
    >
      <div
        className="h-6 w-3 rounded-full bg-hl-gold-glow blur-[1px] [animation:candle-flicker_1.8s_ease-in-out_infinite]"
        style={{ clipPath: "ellipse(50% 60% at 50% 60%)" }}
      />
      <div className="h-14 w-3 rounded-sm bg-hl-text/80" />
      <div className="h-1.5 w-8 rounded-sm bg-hl-gold/70" />
    </div>
  );
}

export default function EntranceScene() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-hl-black px-6 py-16 text-center">
      {/* Background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(74,26,122,0.55),transparent_65%)]"
      />

      {/* Drifting fog */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_at_50%_100%,rgba(154,138,122,0.18),transparent_70%)] [animation:fog-drift_14s_ease-in-out_infinite_alternate]"
      />

      {/* Rising sparks */}
      {SPARKS.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 rounded-full bg-hl-gold-glow opacity-0"
          style={{
            left: s.left,
            width: s.size,
            height: s.size,
            animation: `rise ${s.duration} linear ${s.delay} infinite`,
          }}
        />
      ))}

      {/* Candles */}
      <Candle className="bottom-24 left-[8%] hidden sm:flex" />
      <Candle className="bottom-24 right-[8%] hidden sm:flex" />

      {/* Content */}
      <div className="relative z-10 flex max-w-2xl flex-col items-center gap-6 [animation:fade-up_1.2s_ease-out_both]">
        <div
          aria-hidden="true"
          className="flex items-end gap-1.5 [animation:float_5s_ease-in-out_infinite]"
        >
          {BOOKS.map((b, i) => (
            <div
              key={i}
              className="w-5 rounded-t-sm border border-hl-gold/40 sm:w-6"
              style={{
                height: b.h,
                background: b.color,
                boxShadow: "0 0 16px rgba(201,168,76,0.25)",
              }}
            />
          ))}
        </div>

        <h1 className="font-serif text-4xl font-semibold tracking-wide text-hl-gold [text-shadow:0_0_24px_rgba(240,192,96,0.45)] sm:text-6xl">
          The Haunted Library
        </h1>

        <p className="max-w-md text-base leading-relaxed text-hl-text-muted sm:text-lg">
          Ancient books wait in the dark. Upload a PDF, and the pages will
          answer, whisper, and test you in return.
        </p>

        <Link
          href="/bookshelf"
          className="mt-4 rounded-md border border-hl-gold bg-hl-purple-dark px-8 py-3 text-lg font-medium tracking-wider text-hl-gold-glow transition-colors [animation:glow-pulse_3s_ease-in-out_infinite] hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hl-gold-glow"
        >
          Enter Library
        </Link>
      </div>
    </main>
  );
}
