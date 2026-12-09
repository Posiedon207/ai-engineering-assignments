import { buildEvaluatorSystemPrompt, buildReviewPrompt } from "../prompts/evaluator.js";
import { INTERVIEWER_SYSTEM_PROMPT, buildQuestionsPrompt } from "../prompts/interviewer.js";
import { askModel } from "./llm.service.js";

// The model remembers nothing between calls, so each one receives the saved profile again.
export const generateQuestions = (profile, questionCount) =>
  askModel(INTERVIEWER_SYSTEM_PROMPT, buildQuestionsPrompt(profile, questionCount));

export const evaluateAnswer = (profile, question, answer, rubric) =>
  askModel(buildEvaluatorSystemPrompt(rubric), buildReviewPrompt(profile, question, answer));
