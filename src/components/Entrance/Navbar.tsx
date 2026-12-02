"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home", match: (path: string) => path === "/" },
  { href: "/library", label: "My Library", match: (path: string) => path.startsWith("/library") || path.startsWith("/reader") },
  { href: "/#about", label: "About", match: () => false },
];

export default function Navbar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-hl-gold/20 bg-hl-black/80 shadow-[0_1px_0_rgba(227,199,138,0.08),0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-3 rounded-full" aria-label="Haunted Library home">
          <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-full border border-hl-gold/60 shadow-[0_0_14px_rgba(198,161,91,0.4)] transition-shadow group-hover:shadow-[0_0_22px_rgba(227,199,138,0.7)]">
            <Image src="/images/haunted-library-logo.webp" alt="" fill sizes="40px" className="origin-[50%_100%] scale-[3] object-cover" />
          </span>
          <span className="hidden font-[family-name:var(--font-display)] text-lg font-semibold tracking-wide text-hl-gold text-glow sm:inline">
            Haunted Library
          </span>
        </Link>

        <ul className="flex items-center gap-1 text-sm sm:gap-4 sm:text-base">
          {LINKS.map((l) => {
            const current = l.match(pathname);
            return (
              <li key={l.label}>
                <Link
                  href={l.href}
                  aria-current={current ? "page" : undefined}
                  className={`relative rounded px-2 py-2 transition-colors hover:text-hl-gold-glow ${current ? "text-hl-gold-glow" : "text-hl-text-muted"}`}
                >
                  {l.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-2 -bottom-0.5 h-px bg-gradient-to-r from-transparent via-hl-gold to-transparent transition-opacity ${current ? "opacity-100" : "opacity-0"}`}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
