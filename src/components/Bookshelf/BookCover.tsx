import Image from "next/image";
import type { Book } from "@/types";

/** Leather tones for generated covers, chosen from the book id so a book keeps its colour. */
const LEATHER = [
  ["#3b2259", "#160c24"],
  ["#4a2a72", "#1a0f2b"],
  ["#2f1d4a", "#120a1d"],
  ["#40214f", "#170b1f"],
  ["#253456", "#0f1322"],
];

function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`absolute h-6 w-6 text-hl-gold/70 ${className}`} aria-hidden="true">
      <path d="M2 2h9M2 2v9M2 2l7 7M6 2c0 3 1 4 4 4" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

/** A book's cover: the PDF's first page, or a gilded leather cover with its title. */
export default function BookCover({ book }: { book: Pick<Book, "id" | "title" | "coverDataUrl"> }) {
  const [from, to] = LEATHER[hash(book.id) % LEATHER.length];
  return (
    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-t-lg bg-hl-black">
      {book.coverDataUrl ? (
        <Image
          src={book.coverDataUrl}
          alt={`Cover of ${book.title}`}
          fill
          unoptimized
          sizes="(min-width: 1024px) 220px, 45vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center"
          style={{ background: `radial-gradient(ellipse at 50% 30%, ${from}, ${to})` }}
        >
          <div aria-hidden="true" className="absolute inset-3 rounded-sm border border-hl-gold/50" />
          <div aria-hidden="true" className="absolute inset-[18px] rounded-sm border border-hl-gold/20" />
          <Corner className="left-2.5 top-2.5" />
          <Corner className="right-2.5 top-2.5 rotate-90" />
          <Corner className="bottom-2.5 right-2.5 rotate-180" />
          <Corner className="bottom-2.5 left-2.5 -rotate-90" />
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" className="text-hl-gold-glow drop-shadow-[0_0_6px_rgba(227,199,138,0.6)]" aria-hidden="true">
            <path d="M12 3l2.2 5.8L20 10l-4.6 3.6L16.8 20 12 16.6 7.2 20l1.4-6.4L4 10l5.8-1.2z" />
          </svg>
          <span className="line-clamp-4 font-serif text-lg font-bold leading-snug text-hl-gold-glow">{book.title}</span>
          <span aria-hidden="true" className="h-px w-12 bg-gradient-to-r from-transparent via-hl-gold to-transparent" />
        </div>
      )}
      {/* Gilded spine with raised bands */}
      <div aria-hidden="true" className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-[#7a5f2c] via-hl-gold to-[#7a5f2c] opacity-90">
        {[18, 50, 82].map((top) => (
          <span key={top} className="absolute left-0 right-0 h-1 bg-[#4b3a19]" style={{ top: `${top}%` }} />
        ))}
      </div>
      {/* Page edges along the fore-edge */}
      <div aria-hidden="true" className="absolute inset-y-1 right-0 w-1 bg-[repeating-linear-gradient(to_bottom,#f1e8d5_0,#f1e8d5_1px,#cdbf9f_1px,#cdbf9f_2px)] opacity-70" />
      {/* Shine that sweeps across on hover */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 group-hover:[animation:shine_1.1s_ease-out]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_30px_rgba(0,0,0,0.55)]" />
    </div>
  );
}
