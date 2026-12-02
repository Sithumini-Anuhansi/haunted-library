import { BOOK_CATEGORIES, type Book, type BookCategory } from "@/types";

export type CategoryFilterValue = "All" | BookCategory;

interface CategoryFilterProps {
  books: Book[];
  value: CategoryFilterValue;
  onChange: (value: CategoryFilterValue) => void;
}

export default function CategoryFilter({ books, value, onChange }: CategoryFilterProps) {
  const options: CategoryFilterValue[] = ["All", ...BOOK_CATEGORIES];
  const count = (option: CategoryFilterValue) =>
    option === "All" ? books.length : books.filter((b) => b.category === option).length;

  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option)}
            className={`rounded-full border px-3 py-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-hl-gold-glow ${
              active
                ? "border-hl-gold bg-hl-purple text-hl-gold-glow shadow-[0_0_12px_rgba(198,161,91,0.35)]"
                : "border-hl-purple text-hl-text-muted hover:border-hl-gold/60 hover:text-hl-text"
            }`}
          >
            {option} <span className="opacity-70">{count(option)}</span>
          </button>
        );
      })}
    </div>
  );
}
