import type { PDFDocumentProxy } from "pdfjs-dist";
import { AiError, generateQuizQuestions } from "@/lib/ai-client";
import { MAX_QUESTIONS_PER_REQUEST, QUIZ_GROUP_CHARS, QUIZ_INPUT_CHARS } from "@/lib/ai-limits";
import { getPageText } from "@/lib/pdf";
import { hasReadableText } from "@/lib/speech";
import { groupPages, spreadPick, type Group } from "@/lib/summary-client";
import type { QuizQuestion, QuizSettings } from "@/types/quiz";

export class QuizError extends Error {
  constructor(
    readonly code: "no_text" | "no_questions",
    message: string,
  ) {
    super(message);
  }
}

export interface QuizProgress {
  phase: "reading" | "writing";
  done: number;
  total: number;
}

const normalize = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Splits the chosen passages between requests round-robin, so every request
 * draws from the whole document rather than one end of it.
 */
export function planRequests(groups: Group[], requestCount: number): { inputs: string[]; used: number } {
  const perRequest = Math.max(1, Math.floor(QUIZ_INPUT_CHARS / (QUIZ_GROUP_CHARS + 2)));
  const chosen = spreadPick(groups, perRequest * requestCount);
  const buckets: Group[][] = Array.from({ length: requestCount }, () => []);
  chosen.forEach((group, i) => buckets[i % requestCount].push(group));
  const inputs = buckets.filter((b) => b.length > 0).map((bucket) => bucket.map((g) => g.text).join("\n\n"));
  return { inputs, used: chosen.length };
}

interface Options {
  doc: PDFDocumentProxy;
  settings: QuizSettings;
  label: string;
  onProgress: (progress: QuizProgress) => void;
  signal: AbortSignal;
}

/**
 * Writes a quiz from the document's own text using the shared AI integration.
 * Each question comes back with a quote the server has found in the text.
 */
export async function generateQuiz({ doc, settings, label, onProgress, signal }: Options): Promise<{ questions: QuizQuestion[]; notices: string[] }> {
  const pages: { page: number; text: string }[] = [];
  for (let page = 1; page <= doc.numPages; page++) {
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    const text = await getPageText(doc, page);
    if (hasReadableText(text)) pages.push({ page, text });
    if (page % 5 === 0 || page === doc.numPages) onProgress({ phase: "reading", done: page, total: doc.numPages });
  }
  if (pages.length === 0) {
    throw new QuizError(
      "no_text",
      "No text could be extracted from this document. Scanned pages are pictures of text, so no questions can be written from them.",
    );
  }

  const groups = groupPages(pages, QUIZ_GROUP_CHARS);
  const requestCount = settings.count > 10 ? 2 : 1;
  const { inputs, used } = planRequests(groups, requestCount);
  // Ask for a couple of extra questions, since any the text does not support are thrown away.
  const perRequest = Math.min(MAX_QUESTIONS_PER_REQUEST, Math.ceil(settings.count / inputs.length) + 2);
  const notices: string[] = [];
  if (used < groups.length) {
    notices.push(`This document is long, so the questions come from ${used} passages spread across it rather than every page.`);
  }

  const collected: QuizQuestion[] = [];
  for (let i = 0; i < inputs.length; i++) {
    onProgress({ phase: "writing", done: i, total: inputs.length });
    const request = {
      difficulty: settings.difficulty,
      questionType: settings.questionType,
      count: perRequest,
      label,
      input: inputs[i],
      avoid: collected.map((q) => q.prompt.slice(0, 400)).slice(-30),
    };
    let reply;
    try {
      reply = await generateQuizQuestions(request, signal);
    } catch (error) {
      // An unreadable or empty reply is often a one-off from the model; ask once more.
      if (!(error instanceof AiError) || error.code !== "bad_response") throw error;
      reply = await generateQuizQuestions(request, signal);
    }
    const known = new Set(collected.map((q) => normalize(q.prompt)));
    collected.push(...reply.questions.filter((q) => !known.has(normalize(q.prompt))));
    if (collected.length >= settings.count + 2) break;
  }
  onProgress({ phase: "writing", done: inputs.length, total: inputs.length });

  if (collected.length === 0) {
    throw new QuizError(
      "no_questions",
      "No questions could be tied to the text of this document, so none were kept. Please try again.",
    );
  }
  const questions = shuffle(collected).slice(0, settings.count);
  if (questions.length < settings.count) {
    notices.push(`Only ${questions.length} of the ${settings.count} questions could be written that the text clearly supports.`);
  }
  return { questions, notices };
}

export function scoreQuiz(questions: QuizQuestion[], answers: (number | null)[]): { score: number; percentage: number } {
  const score = questions.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0);
  return { score, percentage: questions.length ? Math.round((score / questions.length) * 100) : 0 };
}
