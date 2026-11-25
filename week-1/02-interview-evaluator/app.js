import { createEndpoint, isText } from "../shared/http.js";
import { EVALUATOR_SYSTEM_PROMPT, buildEvaluationPrompt } from "./prompt.js";

const REQUIRED = ["topic", "difficulty", "question", "candidateAnswer"];

function validate(body) {
  const missing = REQUIRED.find((field) => !isText(body[field]));
  if (missing) return `${missing} is required`;
  if (body.referenceAnswer !== undefined && !isText(body.referenceAnswer)) return "referenceAnswer must be non-empty text";
}

export const createApp = ({ llm }) =>
  createEndpoint({
    path: "/interview/evaluate",
    validate,
    respond: async (body) => {
      const message = await llm.invoke([
        { role: "system", content: EVALUATOR_SYSTEM_PROMPT },
        { role: "user", content: buildEvaluationPrompt(body) },
      ]);
      return message.text;
    },
  });
