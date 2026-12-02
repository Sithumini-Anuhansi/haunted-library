import BookCard, { type BookActions } from "./BookCard";
import type { Book } from "@/types";

interface BookSectionProps extends BookActions {
  id: string;
  title: string;
  books: Book[];
}

export default function BookSection({ id, title, books, ...actions }: BookSectionProps) {
  return (
    <section aria-labelledby={id} className="mt-10">
      <h2
        id={id}
        className="mb-4 flex items-baseline gap-3 font-serif text-xl font-semibold text-hl-gold text-glow sm:text-2xl"
      >
        {title}
        <span className="text-sm font-normal text-hl-text-muted">{books.length}</span>
      </h2>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
        {books.map((book, i) => (
          <li key={book.id} className="flex [animation:fade-up_0.5s_ease-out_both]" style={{ animationDelay: `${Math.min(i, 10) * 50}ms` }}>
            <div className="w-full">
              <BookCard book={book} {...actions} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
