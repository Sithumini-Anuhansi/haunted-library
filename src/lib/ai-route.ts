import "server-only";
import { z } from "zod";
import { AiServiceError } from "@/lib/ai-server";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";

function errorResponse(status: number, code: string, message: string, retryAfter?: number): Response {
  return Response.json(
    { error: { code, message } },
    { status, headers: retryAfter ? { "Retry-After": String(retryAfter) } : undefined },
  );
}

interface HandlerOptions<T> {
  /** Used to give each route its own rate-limit bucket. */
  name: string;
  limitPerMinute: number;
  maxBodyBytes: number;
  schema: z.ZodType<T>;
  run: (input: T) => Promise<unknown>;
}

/**
 * Shared gatekeeping for the AI routes: content type, body size, rate limit,
 * input validation and error mapping. Book text is never logged.
 */
export async function handleAiRequest<T>(request: Request, options: HandlerOptions<T>): Promise<Response> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return errorResponse(415, "unsupported_media_type", "Requests must be sent as JSON.");
  }

  const limit = checkRateLimit(`${options.name}:${clientKey(request)}`, options.limitPerMinute, 60_000);
  if (!limit.ok) {
    return errorResponse(429, "rate_limited", "You are asking too quickly. Please wait a moment and try again.", limit.retryAfter);
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return errorResponse(400, "invalid_request", "The request could not be read.");
  }
  if (new TextEncoder().encode(raw).length > options.maxBodyBytes) {
    return errorResponse(413, "too_large", "That request is too large.");
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return errorResponse(400, "invalid_request", "The request was not valid JSON.");
  }

  const parsed = options.schema.safeParse(json);
  if (!parsed.success) {
    return errorResponse(400, "invalid_request", "The request was not in the expected format.");
  }

  try {
    return Response.json(await options.run(parsed.data));
  } catch (error) {
    if (error instanceof AiServiceError) {
      return errorResponse(error.status, error.code, error.message, error.retryAfter);
    }
    console.error("[ai] unexpected error");
    return errorResponse(500, "server_error", "Something went wrong on the server.");
  }
}
