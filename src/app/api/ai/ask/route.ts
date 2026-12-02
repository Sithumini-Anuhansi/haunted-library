import { ASK_REQUESTS_PER_MINUTE, MAX_ASK_BODY_BYTES } from "@/lib/ai-limits";
import { handleAiRequest } from "@/lib/ai-route";
import { AiServiceError, createChatCompletion } from "@/lib/ai-server";
import { askSchema, buildMessages, finalizeReply } from "@/lib/librarian";

export async function POST(request: Request) {
  return handleAiRequest(request, {
    name: "ask",
    limitPerMinute: ASK_REQUESTS_PER_MINUTE,
    maxBodyBytes: MAX_ASK_BODY_BYTES,
    schema: askSchema,
    run: async (input) => {
      const raw = await createChatCompletion(buildMessages(input));
      const reply = finalizeReply(raw, input.sources);
      if (!reply) {
        throw new AiServiceError(502, "bad_response", "The Librarian's reply could not be understood. Please ask again.");
      }
      return reply;
    },
  });
}
