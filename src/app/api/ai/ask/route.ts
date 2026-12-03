import { ASK_REQUESTS_PER_MINUTE, MAX_ASK_BODY_BYTES } from "@/lib/ai-limits";
import { handleAiRequest } from "@/lib/ai-route";
import { completeChat } from "@/lib/ai-server";
import { askSchema, buildMessages, finalizeReply } from "@/lib/librarian";

export async function POST(request: Request) {
  return handleAiRequest(request, {
    name: "ask",
    limitPerMinute: ASK_REQUESTS_PER_MINUTE,
    maxBodyBytes: MAX_ASK_BODY_BYTES,
    schema: askSchema,
    run: (input) =>
      completeChat(buildMessages(input), {
        parse: (raw) => finalizeReply(raw, input.sources),
        unusableMessage: "The Librarian's reply could not be understood. Please ask again.",
      }),
  });
}
