import Image from "next/image";
import Link from "next/link";
import FloatingParticles from "@/components/ui/FloatingParticles";
import LibraryDoors from "./LibraryDoors";

export default function HeroSection() {
  return (
    <section className="relative isolate flex min-h-[calc(100dvh-65px)] flex-col items-center justify-center overflow-hidden px-4 py-12 text-center sm:px-6">
      {/* Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_30%,rgba(155,114,200,0.28),transparent_60%),radial-gradient(ellipse_at_50%_100%,rgba(37,20,56,0.95),transparent_70%)]"
      />
      <LibraryDoors />
      <div
        aria-hidden="true"
        className="hl-decor-motion pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_at_50%_100%,rgba(171,159,189,0.16),transparent_70%)] [animation:fog-drift_14s_ease-in-out_infinite_alternate]"
      />
      <FloatingParticles />

      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center gap-5 [animation:fade-up_1.2s_ease-out_1s_both]">
        <div className="mask-fade w-full max-w-xl drop-shadow-[0_0_40px_rgba(155,114,200,0.18)] [animation:float_6s_ease-in-out_infinite]">
          <Image
            src="/images/haunted-library-logo.webp"
            alt="Haunted Library: a glowing open book beneath a witch hat, ghost and candles"
            width={1152}
            height={768}
            priority
            sizes="(min-width: 640px) 576px, 100vw"
            className="h-auto w-full"
          />
        </div>

        <h1 className="text-3xl font-semibold leading-tight tracking-wide text-hl-gold [animation:title-glow_5s_ease-in-out_infinite] sm:text-5xl">
          Welcome to the Haunted Library
        </h1>

        <p className="max-w-xl font-serif text-lg italic leading-relaxed text-hl-text sm:text-2xl">
          Enter the library. Awaken the knowledge. Discover the unknown.
        </p>

        <Link
          href="/library"
          className="group relative mt-3 inline-flex items-center gap-3 overflow-hidden rounded-full border border-hl-gold bg-gradient-to-b from-hl-purple to-hl-purple-dark px-9 py-3.5 text-base font-semibold tracking-[0.12em] text-hl-gold-glow uppercase shadow-[0_0_24px_rgba(198,161,91,0.35)] [animation:glow-pulse_3s_ease-in-out_infinite] hover:-translate-y-0.5 hover:shadow-[0_0_40px_rgba(227,199,138,0.6)] focus-visible:outline-offset-4 sm:text-lg"
        >
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent [animation:shine_3.5s_ease-in-out_2.5s_infinite]" />
          <span className="relative">Enter the Library</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="relative transition-transform group-hover:translate-x-1">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
