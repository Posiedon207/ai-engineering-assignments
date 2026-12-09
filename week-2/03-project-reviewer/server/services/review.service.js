import { buildReviewerSystemPrompt, buildSubmissionPrompt } from "../prompts/reviewer.js";
import { askModel } from "./llm.service.js";

export const generateDraft = (rubric, submission) =>
  askModel(buildReviewerSystemPrompt(rubric), buildSubmissionPrompt(submission));
