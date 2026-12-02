import Image from "next/image";
import type { Book } from "@/types";

const PLACEHOLDER_BACKGROUNDS = [
  "linear-gradient(160deg, #2e1050, #12061f)",
  "linear-gradient(160deg, #3a1560, #160a26)",
  "linear-gradient(160deg, #4a1a7a, #1a0a2e)",
  "linear-gradient(160deg, #26104a, #0d0618)",
];

function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export default function BookCover({ book }: { book: Pick<Book, "id" | "title" | "coverDataUrl"> }) {
  return (
    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-t-lg bg-hl-black">
      {book.coverDataUrl ? (
        <Image
          src={book.coverDataUrl}
          alt={`Cover of ${book.title}`}
          fill
          unoptimized
          sizes="(min-width: 1024px) 220px, 45vw"
          className="object-cover"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-3 p-5 text-center"
          style={{ background: PLACEHOLDER_BACKGROUNDS[hash(book.id) % PLACEHOLDER_BACKGROUNDS.length] }}
        >
          <div className="absolute inset-3 rounded border border-hl-gold/40" aria-hidden="true" />
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
            className="text-hl-gold-glow"
            aria-hidden="true"
          >
            <path d="M12 3l2.2 5.8L20 10l-4.6 3.6L16.8 20 12 16.6 7.2 20l1.4-6.4L4 10l5.8-1.2z" />
          </svg>
          <span className="line-clamp-4 font-serif text-base font-semibold leading-snug text-hl-gold">
            {book.title}
          </span>
        </div>
      )}
      {/* Gilded spine */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-hl-gold/80 via-hl-gold/30 to-hl-gold/80"
      />
    </div>
  );
}
