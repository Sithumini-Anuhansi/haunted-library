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

/** Long structured replies (quizzes, detailed summaries) can take a free model over a minute. */
const REQUEST_TIMEOUT_MS = 90_000;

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
    chatModel: process.env.LLM_MODEL?.trim() || "gpt-4o-mini",
    embeddingModel: process.env.EMBEDDING_MODEL?.trim() || "text-embedding-3-small",
  };
}

async function post(path: string, body: unknown): Promise<unknown> {
  const { apiKey, baseUrl } = config();
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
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
      const retry = Number(response.headers.get("retry-after"));
      throw new AiServiceError(
        429,
        "rate_limited",
        "The AI service is busy right now. Please wait a moment and try again.",
        Number.isFinite(retry) && retry > 0 ? Math.ceil(retry) : undefined,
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
    // The time limit can run out while the reply is still arriving.
    if (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new AiServiceError(504, "timeout", "The AI service took too long to answer. Please try again.");
    }
    throw new AiServiceError(502, "bad_response", "The AI service sent a reply that could not be read.");
  }
}

export async function createEmbeddings(texts: string[]): Promise<{ embeddings: number[][]; model: string }> {
  const { embeddingModel } = config();
  const result = (await post("/embeddings", { model: embeddingModel, input: texts })) as {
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

export async function createChatCompletion(messages: ChatTurn[], options: { json?: boolean } = {}): Promise<string> {
  const { chatModel } = config();
  const result = (await post("/chat/completions", {
    model: chatModel,
    messages,
    temperature: 0.2,
    // JSON mode suits short structured replies; long prose is more reliable as plain text.
    ...(options.json === false ? {} : { response_format: { type: "json_object" } }),
  })) as { choices?: { message?: { content?: unknown } }[] };
  const content = result.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new AiServiceError(502, "bad_response", "The AI service sent an empty reply. Please try again.");
  }
  return content;
}
