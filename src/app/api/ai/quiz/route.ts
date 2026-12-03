import { MAX_QUIZ_BODY_BYTES, QUIZ_REQUESTS_PER_MINUTE } from "@/lib/ai-limits";
import { handleAiRequest } from "@/lib/ai-route";
import { completeChat } from "@/lib/ai-server";
import { buildQuizMessages, finalizeQuiz, quizSchema } from "@/lib/quiz";

export async function POST(request: Request) {
  return handleAiRequest(request, {
    name: "quiz",
    limitPerMinute: QUIZ_REQUESTS_PER_MINUTE,
    maxBodyBytes: MAX_QUIZ_BODY_BYTES,
    schema: quizSchema,
    run: (input) =>
      completeChat(buildQuizMessages(input), {
        // A reply with no question the text supports is as unusable as unreadable JSON.
        parse: (raw) => {
          const result = finalizeQuiz(raw, input);
          return result && result.questions.length > 0 ? result : null;
        },
        unusableMessage: "The AI could not write questions that match this document's text. Please try again.",
      }),
  });
}
