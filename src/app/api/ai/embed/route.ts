import { EMBED_REQUESTS_PER_MINUTE, MAX_EMBED_BODY_BYTES } from "@/lib/ai-limits";
import { handleAiRequest } from "@/lib/ai-route";
import { createEmbeddings } from "@/lib/ai-server";
import { embedSchema } from "@/lib/librarian";

export async function POST(request: Request) {
  return handleAiRequest(request, {
    name: "embed",
    limitPerMinute: EMBED_REQUESTS_PER_MINUTE,
    maxBodyBytes: MAX_EMBED_BODY_BYTES,
    schema: embedSchema,
    run: (input) => createEmbeddings(input.texts),
  });
}
