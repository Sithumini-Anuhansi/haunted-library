import { MAX_QUIZ_BODY_BYTES, QUIZ_REQUESTS_PER_MINUTE } from "@/lib/ai-limits";
import { handleAiRequest } from "@/lib/ai-route";
import { AiServiceError, createChatCompletion } from "@/lib/ai-server";
import { buildQuizMessages, finalizeQuiz, quizSchema } from "@/lib/quiz";

export async function POST(request: Request) {
  return handleAiRequest(request, {
    name: "quiz",
    limitPerMinute: QUIZ_REQUESTS_PER_MINUTE,
    maxBodyBytes: MAX_QUIZ_BODY_BYTES,
    schema: quizSchema,
    run: async (input) => {
      const raw = await createChatCompletion(buildQuizMessages(input));
      const result = finalizeQuiz(raw, input);
      if (!result) {
        throw new AiServiceError(502, "bad_response", "The questions came back in a form that could not be read. Please try again.");
      }
      return result;
    },
  });
}
