export const QUESTION_COUNTS = [5, 10, 15, 20] as const;
export type QuestionCount = (typeof QUESTION_COUNTS)[number];

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** mc = multiple choice, tf = true/false. */
export const QUESTION_TYPES = ["mc", "tf", "mixed"] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export interface QuizSettings {
  count: QuestionCount;
  difficulty: Difficulty;
  questionType: QuestionType;
}

export interface QuizQuestion {
  id: string;
  kind: "mc" | "tf";
  /** The question, or the statement for true/false. */
  prompt: string;
  /** Four options for multiple choice; ["True", "False"] for true/false. */
  options: string[];
  /** Index of the correct option. */
  answer: number;
  explanation: string;
  /** The PDF page the supporting quote was found on (verified by the server). */
  page: number;
  /** Words copied from the document that support the answer (verified by the server). */
  quote: string;
}

export interface QuizGenerateRequest {
  difficulty: Difficulty;
  questionType: QuestionType;
  /** How many questions to ask for in this request. */
  count: number;
  label: string;
  /** Page-tagged document text: "[Page N]\n..." blocks. */
  input: string;
  /** Questions already written, so they are not repeated. */
  avoid: string[];
}

export interface QuizGenerateResponse {
  questions: QuizQuestion[];
  /** Questions the model wrote that were thrown away because the text did not support them. */
  dropped: number;
}

export interface QuizAttempt {
  id: string;
  bookId: string;
  createdAt: number;
  difficulty: Difficulty;
  questionType: QuestionType;
  questionCount: number;
  score: number;
  percentage: number;
  /** Kept so a past attempt can be reviewed or retried. */
  questions: QuizQuestion[];
  /** The option chosen for each question, or null when skipped. */
  answers: (number | null)[];
  notices: string[];
}
