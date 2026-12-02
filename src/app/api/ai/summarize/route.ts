import {
  MAX_SUMMARY_BODY_BYTES,
  SUMMARY_REQUESTS_PER_MINUTE,
} from "@/lib/ai-limits";
import { handleAiRequest } from "@/lib/ai-route";
import { AiServiceError, createChatCompletion } from "@/lib/ai-server";
import { buildSummaryMessages, finalizeSummary, summarizeSchema } from "@/lib/summarizer";

export async function POST(request: Request) {
  return handleAiRequest(request, {
    name: "summarize",
    limitPerMinute: SUMMARY_REQUESTS_PER_MINUTE,
    maxBodyBytes: MAX_SUMMARY_BODY_BYTES,
    schema: summarizeSchema,
    run: async (input) => {
      const raw = await createChatCompletion(buildSummaryMessages(input), { json: false });
      const reply = finalizeSummary(raw, input);
      if (!reply) {
        throw new AiServiceError(502, "bad_response", "The summary came back empty. Please try again.");
      }
      return reply;
    },
  });
}
