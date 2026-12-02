interface BookSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export default function BookSearch({ value, onChange }: BookSearchProps) {
  return (
    <div className="relative flex-1">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-hl-text-muted"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search the shelves by title..."
        aria-label="Search books by title"
        className="w-full rounded-md border border-hl-purple bg-hl-purple-dark/70 py-2.5 pl-10 pr-3 text-hl-text placeholder:text-hl-text-muted focus:border-hl-gold focus:outline-none focus:ring-2 focus:ring-hl-gold/40"
      />
    </div>
  );
}
