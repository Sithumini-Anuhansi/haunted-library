import { MAX_SUMMARY_BODY_BYTES, SUMMARY_REQUESTS_PER_MINUTE } from "@/lib/ai-limits";
import { handleAiRequest } from "@/lib/ai-route";
import { completeChat } from "@/lib/ai-server";
import { buildSummaryMessages, finalizeSummary, summarizeSchema } from "@/lib/summarizer";

export async function POST(request: Request) {
  return handleAiRequest(request, {
    name: "summarize",
    limitPerMinute: SUMMARY_REQUESTS_PER_MINUTE,
    maxBodyBytes: MAX_SUMMARY_BODY_BYTES,
    schema: summarizeSchema,
    run: (input) =>
      completeChat(buildSummaryMessages(input), {
        json: false,
        parse: (raw) => finalizeSummary(raw, input),
        unusableMessage: "The summary came back empty. Please try again.",
      }),
  });
}
