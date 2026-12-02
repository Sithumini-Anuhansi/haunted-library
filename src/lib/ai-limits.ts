/** Limits shared by the browser and the API routes, so both sides agree. */
export const MAX_QUESTION_CHARS = 1000;
export const MAX_HISTORY_TURNS = 6;
export const MAX_HISTORY_CHARS = 2000;

/** Passages sent to the model with each question. The whole book is never sent. */
export const RETRIEVED_PASSAGES = 6;
export const MAX_PASSAGES_PER_REQUEST = 8;
export const MAX_PASSAGE_CHARS = 2000;

export const CHUNK_TARGET_CHARS = 1000;
export const CHUNK_OVERLAP_CHARS = 200;

export const EMBED_BATCH_SIZE = 48;
export const MAX_EMBED_TEXTS = 64;
export const MAX_PAGE_NUMBER = 100_000;

export const MAX_ASK_BODY_BYTES = 64 * 1024;
export const MAX_EMBED_BODY_BYTES = 256 * 1024;

export const ASK_REQUESTS_PER_MINUTE = 20;
export const EMBED_REQUESTS_PER_MINUTE = 120;

/** Spell of Summarization. Large documents are split into groups, summarised, then combined. */
export const SUMMARY_REQUESTS_PER_MINUTE = 40;
export const MAX_SUMMARY_BODY_BYTES = 96 * 1024;
export const MAX_SUMMARY_INPUT_CHARS = 16_000;
export const MAX_SUMMARY_LABEL_CHARS = 200;
/** Text this short is summarised in a single request. */
export const SUMMARY_DIRECT_CHARS = 14_000;
export const SUMMARY_GROUP_CHARS = 9_000;
/** Longer documents are sampled evenly down to this many groups, and the reader is told. */
export const SUMMARY_MAX_GROUPS = 16;
export const SUMMARY_MERGE_BATCH_CHARS = 12_000;
export const SUMMARY_CONCURRENCY = 2;

/** Trial of Knowledge. A quiz is written in one or two requests from passages spread across the document. */
export const QUIZ_REQUESTS_PER_MINUTE = 20;
export const MAX_QUIZ_BODY_BYTES = 64 * 1024;
export const MAX_QUIZ_INPUT_CHARS = 14_000;
export const QUIZ_INPUT_CHARS = 13_000;
export const QUIZ_GROUP_CHARS = 2_500;
export const MAX_QUESTIONS_PER_REQUEST = 12;
