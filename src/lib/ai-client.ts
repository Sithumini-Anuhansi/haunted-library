import type { ApiErrorBody, AskRequest, AskResponse, EmbedResponse } from "@/types/ai";
import type { QuizGenerateRequest, QuizGenerateResponse } from "@/types/quiz";
import type { SummarizeRequest, SummarizeResponse } from "@/types/summary";

/** An error from the AI routes with a message that is safe to show to the reader. */
export class AiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
    readonly retryAfter?: number,
  ) {
    super(message);
  }
}

const MAX_RETRIES = 3;
const MAX_WAIT_MS = 15_000;

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

async function postJson<T>(url: string, body: unknown, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new AiError("network", "The Librarian could not be reached. Check your connection and try again.", 0);
  }

  if (!response.ok) {
    let parsed: Partial<ApiErrorBody> = {};
    try {
      parsed = (await response.json()) as ApiErrorBody;
    } catch {
      // Not a JSON error; fall through to a generic message.
    }
    const retryAfter = Number(response.headers.get("retry-after")) || undefined;
    throw new AiError(
      parsed.error?.code ?? "unknown",
      parsed.error?.message ?? "Something went wrong. Please try again.",
      response.status,
      retryAfter,
    );
  }
  return (await response.json()) as T;
}

/** Retries rate-limited calls a few times, honouring the server's Retry-After. */
async function withRetry<T>(call: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      const retryable = error instanceof AiError && error.code === "rate_limited" && attempt < MAX_RETRIES;
      if (!retryable) throw error;
      const wait = Math.min((error.retryAfter ?? 2 ** attempt) * 1000, MAX_WAIT_MS);
      await sleep(wait, signal);
    }
  }
}

export function embedTexts(texts: string[], signal?: AbortSignal): Promise<EmbedResponse> {
  return withRetry(() => postJson<EmbedResponse>("/api/ai/embed", { texts }, signal), signal);
}

export function askLibrarian(request: AskRequest, signal?: AbortSignal): Promise<AskResponse> {
  return postJson<AskResponse>("/api/ai/ask", request, signal);
}


/** One step of a summary. Retried automatically when the AI service is rate limited. */
export function summarizeText(request: SummarizeRequest, signal?: AbortSignal): Promise<SummarizeResponse> {
  return withRetry(() => postJson<SummarizeResponse>("/api/ai/summarize", request, signal), signal);
}

/** Asks for quiz questions. Retried automatically when the AI service is rate limited. */
export function generateQuizQuestions(request: QuizGenerateRequest, signal?: AbortSignal): Promise<QuizGenerateResponse> {
  return withRetry(() => postJson<QuizGenerateResponse>("/api/ai/quiz", request, signal), signal);
}