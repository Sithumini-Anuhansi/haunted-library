export const BOOK_CATEGORIES = [
  "Fiction",
  "Non-Fiction",
  "Fantasy",
  "Science",
  "History",
  "Education",
  "Other",
] as const;

export type BookCategory = (typeof BOOK_CATEGORIES)[number];

/** Book metadata. The PDF itself is stored separately (see lib/db.ts). */
export interface Book {
  id: string;
  title: string;
  filename: string;
  fileSize: number;
  pageCount: number;
  category: BookCategory;
  addedAt: number;
  lastOpenedAt?: number;
  favorite: boolean;
  coverDataUrl?: string;
  /** 1-indexed page the reader was last on. */
  lastReadPage?: number;
  /** 1-indexed bookmarked pages, ascending. */
  bookmarks?: number[];
}
