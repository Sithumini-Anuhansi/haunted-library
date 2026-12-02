export const SUMMARY_MODES = ["quick", "detailed", "chapters", "keypoints", "terms", "simple"] as const;
export type SummaryMode = (typeof SUMMARY_MODES)[number];

/**
 * notes - turn one chunk of the document into compact working notes
 * merge - combine several sets of notes into one shorter set
 * final - write the summary the reader asked for
 */
export type SummaryStage = "notes" | "merge" | "final";

export interface PageRange {
  /** 1-indexed, inclusive. */
  start: number;
  end: number;
}

export interface SummarizeRequest {
  stage: SummaryStage;
  mode: SummaryMode;
  /** Document title and, for a chapter, its name. Context only. */
  label: string;
  range: PageRange;
  /** Whether `input` is page-tagged document text or notes made from it. */
  inputKind: "text" | "notes";
  input: string;
  /** Set when the notes come from a sample of the sections, not all of them. */
  coverage?: { used: number; total: number };
}

export interface SummarizeResponse {
  /** Markdown. Page references were checked against the supplied input. */
  text: string;
  /** Pages the text cites, all verified to appear in the input. */
  pages: number[];
}

export interface Chapter {
  id: string;
  title: string;
  startPage: number;
  /** The next chapter's first page. A chapter can begin part-way down a page, so ranges may share a page. */
  endPage: number;
  source: "outline" | "headings";
}

/** A generated summary that has not necessarily been saved yet. */
export interface SummaryResult {
  mode: SummaryMode;
  range: PageRange;
  /** Chapter title when a chapter was chosen. */
  sectionLabel: string | null;
  text: string;
  pages: number[];
  /** Plain-language notes about what the summary does not cover. */
  notices: string[];
  createdAt: number;
}

export interface SavedSummary extends SummaryResult {
  id: string;
  bookId: string;
}
