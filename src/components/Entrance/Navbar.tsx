import Image from "next/image";
import Link from "next/link";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/bookshelf", label: "My Library" },
  { href: "#about", label: "About" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-hl-gold/20 bg-hl-black/75 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6"
      >
        <Link href="/" className="flex items-center gap-3" aria-label="Haunted Library home">
          <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-full border border-hl-gold/60 shadow-[0_0_14px_rgba(201,168,76,0.4)]">
            <Image
              src="/images/haunted-library-logo.png"
              alt=""
              fill
              sizes="40px"
              className="origin-[50%_72%] scale-[2.4] object-cover object-[50%_72%]"
            />
          </span>
          <span className="hidden text-lg font-semibold tracking-wide text-hl-gold text-glow sm:inline">
            Haunted Library
          </span>
        </Link>

        <ul className="flex items-center gap-4 text-sm sm:gap-8 sm:text-base">
          {LINKS.map((l) => (
            <li key={l.label}>
              <Link
                href={l.href}
                className="text-hl-text-muted transition-colors hover:text-hl-gold-glow focus-visible:text-hl-gold-glow focus-visible:outline-none"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
