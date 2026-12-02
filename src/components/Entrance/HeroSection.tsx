import Image from "next/image";
import Link from "next/link";

const SPARKS = [
  { left: "6%", delay: "0s", duration: "11s", size: 4 },
  { left: "18%", delay: "3s", duration: "14s", size: 3 },
  { left: "31%", delay: "6s", duration: "12s", size: 5 },
  { left: "46%", delay: "1.5s", duration: "15s", size: 3 },
  { left: "61%", delay: "4.5s", duration: "10s", size: 4 },
  { left: "74%", delay: "8s", duration: "13s", size: 5 },
  { left: "86%", delay: "2s", duration: "12s", size: 3 },
  { left: "94%", delay: "7s", duration: "16s", size: 4 },
];

export default function HeroSection() {
  return (
    <section className="relative flex min-h-[calc(100dvh-65px)] flex-col items-center justify-center overflow-hidden px-4 py-12 text-center sm:px-6">
      {/* Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(74,26,122,0.6),transparent_65%),radial-gradient(ellipse_at_50%_100%,rgba(26,10,46,0.9),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_at_50%_100%,rgba(154,138,122,0.18),transparent_70%)] [animation:fog-drift_14s_ease-in-out_infinite_alternate]"
      />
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

      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center gap-5 [animation:fade-up_1.2s_ease-out_both]">
        <div className="mask-fade w-full max-w-xl [animation:float_6s_ease-in-out_infinite]">
          <Image
            src="/images/haunted-library-logo.png"
            alt="Haunted Library: a glowing open book beneath a witch hat, ghost and candles"
            width={1536}
            height={1024}
            priority
            sizes="(min-width: 640px) 576px, 100vw"
            className="h-auto w-full"
          />
        </div>

        <h1 className="font-serif text-3xl font-semibold leading-tight tracking-wide text-hl-gold text-glow sm:text-5xl">
          Welcome to the Haunted Library
        </h1>

        <p className="max-w-xl text-base leading-relaxed text-hl-text sm:text-xl">
          Enter the library. Awaken the knowledge. Discover the unknown.
        </p>

        <Link
          href="/bookshelf"
          className="mt-3 rounded-md border border-hl-gold bg-hl-purple-dark px-8 py-3 text-base font-medium tracking-wider text-hl-gold-glow transition-colors [animation:glow-pulse_3s_ease-in-out_infinite] hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hl-gold-glow sm:text-lg"
        >
          Enter the Library
        </Link>
      </div>
    </section>
  );
}
