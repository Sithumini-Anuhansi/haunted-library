import "server-only";

/**
 * Talks to an OpenAI-compatible provider. Runs on the server only: the API key
 * is read from the environment here and never reaches the browser.
 */

export class AiServiceError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly retryAfter?: number,
  ) {
    super(message);
  }
}

/** Embeddings are quick; a stuck request should fail fast. */
const EMBED_TIMEOUT_MS = 30_000;
/**
 * One chat attempt. Free models sometimes stall, so an attempt that takes this long is
 * abandoned and the next model in LLM_MODEL is tried instead.
 */
const CHAT_ATTEMPT_TIMEOUT_MS = 45_000;
/** All chat attempts together, so a request never hangs indefinitely. */
const CHAT_TOTAL_BUDGET_MS = 120_000;
/** Shortest time worth giving a fallback attempt. */
const MIN_ATTEMPT_MS = 8_000;
/** A model that has not answered by now gets a second model started alongside it. */
const HEDGE_AFTER_MS = 25_000;

function config() {
  const apiKey = process.env.LLM_API_KEY?.trim();
  if (!apiKey) {
    throw new AiServiceError(
      503,
      "not_configured",
      "The Librarian has not been set up yet. The site owner needs to add an AI API key.",
    );
  }
  return {
    apiKey,
    baseUrl: (process.env.LLM_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/+$/, ""),
    // A comma-separated list: the first model is preferred, the rest are fallbacks.
    chatModels: (process.env.LLM_MODEL ?? "")
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean)
      .concat(process.env.LLM_MODEL?.trim() ? [] : ["gpt-4o-mini"]),
    embeddingModel: process.env.EMBEDDING_MODEL?.trim() || "text-embedding-3-small",
  };
}

const CANCELLED = new AiServiceError(499, "cancelled", "The request was cancelled.");

async function post(path: string, body: unknown, timeoutMs: number, cancel?: AbortSignal): Promise<unknown> {
  const { apiKey, baseUrl } = config();
  const signal = cancel ? AbortSignal.any([AbortSignal.timeout(timeoutMs), cancel]) : AbortSignal.timeout(timeoutMs);
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(body),
      signal,
      cache: "no-store",
    });
  } catch (error) {
    // Another model already answered; this attempt was stopped on purpose.
    if (cancel?.aborted) throw CANCELLED;
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new AiServiceError(504, "timeout", "The AI service took too long to answer. Please try again.");
    }
    console.error("[ai] provider unreachable");
    throw new AiServiceError(502, "unreachable", "The AI service could not be reached. Please try again soon.");
  }

  if (!response.ok) {
    // Status only: request and response bodies can contain the reader's book text.
    console.error(`[ai] provider returned HTTP ${response.status} for ${path}`);
    if (response.status === 429) {
      // Error bodies hold only the provider's message, never the book text; read it to tell a
      // brief rate limit apart from a daily allowance that has run out.
      const detail = await response.text().catch(() => "");
      if (/per[-_ ]day|daily/i.test(detail)) {
        throw new AiServiceError(
          429,
          "quota_exhausted",
          "Today's free AI allowance has been used up. It resets daily, or the site owner can add credits to the AI account.",
        );
      }
      const retry = Number(response.headers.get("retry-after"));
      throw new AiServiceError(
        429,
        "rate_limited",
        "The AI service is busy right now. Please wait a moment and try again.",
        Number.isFinite(retry) && retry > 0 ? Math.ceil(retry) : undefined,
      );
    }
    if (response.status === 402) {
      throw new AiServiceError(
        402,
        "quota_exhausted",
        "The AI account has run out of credits. The site owner needs to add credits or choose a free model.",
      );
    }
    if (response.status === 401 || response.status === 403) {
      throw new AiServiceError(502, "provider_auth", "The AI service rejected the server's credentials. The site owner needs to check the API key.");
    }
    throw new AiServiceError(502, "provider_error", "The AI service had a problem. Please try again.");
  }

  try {
    return await response.json();
  } catch (error) {
    if (cancel?.aborted) throw CANCELLED;
    // The time limit can run out while the reply is still arriving.
    if (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new AiServiceError(504, "timeout", "The AI service took too long to answer. Please try again.");
    }
    throw new AiServiceError(502, "bad_response", "The AI service sent a reply that could not be read.");
  }
}

export async function createEmbeddings(texts: string[]): Promise<{ embeddings: number[][]; model: string }> {
  const { embeddingModel } = config();
  const result = (await post("/embeddings", { model: embeddingModel, input: texts }, EMBED_TIMEOUT_MS)) as {
    data?: { index?: number; embedding?: unknown }[];
  };
  const rows = Array.isArray(result.data) ? [...result.data] : [];
  rows.sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  const embeddings = rows.map((row) => row.embedding);
  const valid =
    embeddings.length === texts.length &&
    embeddings.every((e) => Array.isArray(e) && e.length > 0 && e.every((n) => typeof n === "number"));
  if (!valid) {
    throw new AiServiceError(502, "bad_response", "The AI service sent embeddings that could not be used.");
  }
  return { embeddings: embeddings as number[][], model: embeddingModel };
}

export interface ChatTurn {
  role: "system" | "user" | "assistant";
  content: string;
}

/** Errors worth another try with a different model. Bad credentials or missing setup are not. */
function isRetryable(error: unknown): error is AiServiceError {
  return (
    error instanceof AiServiceError &&
    ["timeout", "rate_limited", "quota_exhausted", "provider_error", "unreachable", "bad_response"].includes(error.code)
  );
}

async function completeOnce(model: string, messages: ChatTurn[], json: boolean, timeoutMs: number, signal: AbortSignal): Promise<string> {
  const result = (await post(
    "/chat/completions",
    {
      model,
      messages,
      temperature: 0.2,
      // JSON mode suits short structured replies; long prose is more reliable as plain text.
      ...(json ? { response_format: { type: "json_object" } } : {}),
    },
    timeoutMs,
    signal,
  )) as { choices?: { message?: { content?: unknown } }[] };
  const content = result.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new AiServiceError(502, "bad_response", "The AI service sent an empty reply. Please try again.");
  }
  return content;
}

interface CompletionOptions<T> {
  json?: boolean;
  /**
   * Turns the raw reply into the route's result, or returns null when the reply cannot
   * be used. An unusable reply counts as a failed attempt, so the next model is tried.
   */
  parse: (content: string) => T | null;
  /** Message used when every attempt gave an unusable reply. */
  unusableMessage: string;
}

/**
 * Asks the configured chat model(s) and returns the first usable reply.
 *
 * Models in LLM_MODEL are tried in order. When one fails, the next starts straight
 * away; when one is merely slow, the next starts alongside it after HEDGE_AFTER_MS and
 * whichever gives a usable reply first wins (the other is cancelled). A router such as
 * "openrouter/free" picks a different model each time, so a single entry is used twice.
 */
export function completeChat<T>(messages: ChatTurn[], options: CompletionOptions<T>): Promise<T> {
  const { chatModels } = config();
  const attempts = chatModels.length > 1 ? chatModels : [chatModels[0], chatModels[0]];
  const deadline = Date.now() + CHAT_TOTAL_BUDGET_MS;
  const json = options.json !== false;

  return new Promise<T>((resolve, reject) => {
    const controllers: AbortController[] = [];
    let started = 0;
    let settled = 0;
    let done = false;
    let lastError: AiServiceError | null = null;
    let hedgeTimer: ReturnType<typeof setTimeout> | undefined;

    const finish = () => {
      done = true;
      clearTimeout(hedgeTimer);
      controllers.forEach((c) => c.abort());
    };

    const failed = (model: string) => {
      settled++;
      // Model ids are not sensitive; the request and reply are never logged.
      console.warn(`[ai] ${model} failed (${lastError?.code ?? "error"})`);
      launch();
      if (!done && settled === started) {
        finish();
        reject(lastError ?? new AiServiceError(502, "provider_error", "The AI service had a problem. Please try again."));
      }
    };

    function launch() {
      if (done || started >= attempts.length) return;
      const remaining = deadline - Date.now();
      if (started > 0 && remaining < MIN_ATTEMPT_MS) return;
      const model = attempts[started++];
      const controller = new AbortController();
      controllers.push(controller);
      completeOnce(model, messages, json, Math.min(CHAT_ATTEMPT_TIMEOUT_MS, remaining), controller.signal)
        .then((content) => {
          if (done) return;
          const parsed = options.parse(content);
          if (parsed !== null) {
            finish();
            resolve(parsed);
            return;
          }
          lastError = new AiServiceError(502, "bad_response", options.unusableMessage);
          failed(model);
        })
        .catch((error: unknown) => {
          if (done) return;
          if (!isRetryable(error)) {
            finish();
            reject(error);
            return;
          }
          // A spent daily allowance will not recover by trying another free model.
          if (error.code === "quota_exhausted") {
            finish();
            reject(error);
            return;
          }
          lastError = error;
          failed(model);
        });
      clearTimeout(hedgeTimer);
      hedgeTimer = setTimeout(launch, HEDGE_AFTER_MS);
    }

    launch();
  });
}
