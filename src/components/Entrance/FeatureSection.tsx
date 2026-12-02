import type { ReactNode } from "react";

interface Feature {
  title: string;
  description: string;
  icon: ReactNode;
}

const iconProps = {
  width: 28,
  height: 28,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const FEATURES: Feature[] = [
  {
    title: "Upload and Read",
    description:
      "Place any PDF on the shelf and read it page by page. The library remembers where you stopped.",
    icon: (
      <svg {...iconProps}>
        <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z" />
        <path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
      </svg>
    ),
  },
  {
    title: "Ask the Guardian",
    description:
      "Ask questions about a book. Answers come from its pages, with page references, or an honest \"not found\".",
    icon: (
      <svg {...iconProps}>
        <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z" />
        <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5" />
        <path d="M12 16.5h.01" />
      </svg>
    ),
  },
  {
    title: "Summaries and Quizzes",
    description:
      "Turn long chapters into key points, then test what you remember with a generated quiz.",
    icon: (
      <svg {...iconProps}>
        <path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z" />
        <path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
      </svg>
    ),
  },
  {
    title: "Whispering Pages",
    description:
      "Have the book read aloud. Pick a voice, set the speed, and follow the highlighted words.",
    icon: (
      <svg {...iconProps}>
        <path d="M11 5L6 9H3v6h3l5 4z" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M18.5 5.5a9 9 0 0 1 0 13" />
      </svg>
    ),
  },
];

export default function FeatureSection() {
  return (
    <section
      id="about"
      aria-labelledby="features-heading"
      className="relative scroll-mt-16 px-4 pb-20 pt-16 sm:px-6 sm:pt-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(155,114,200,0.18),transparent_60%)]"
      />
      <div className="relative mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="features-heading"
            className="font-serif text-2xl font-semibold tracking-wide text-hl-gold text-glow sm:text-4xl"
          >
            What Lies Within
          </h2>
          <p className="mt-4 text-hl-text-muted sm:text-lg">
            An AI-powered library where every book you upload comes alive.
          </p>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <li
              key={f.title}
              style={{ animationDelay: `${0.15 * i}s` }}
              className="group rounded-xl border border-hl-purple/60 bg-gradient-to-b from-hl-purple-dark to-hl-black/80 p-6 transition-all duration-300 [animation:fade-up_0.7s_ease-out_both] hover:-translate-y-1.5 hover:border-hl-gold/70 hover:shadow-[0_0_32px_rgba(198,161,91,0.25)]"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-hl-gold/50 bg-hl-black/60 text-hl-gold-glow shadow-[0_0_16px_rgba(198,161,91,0.3)] transition-shadow group-hover:shadow-[0_0_24px_rgba(227,199,138,0.6)]">
                {f.icon}
              </div>
              <h3 className="font-serif text-lg font-semibold text-hl-gold">
                {f.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-hl-text-muted">
                {f.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
