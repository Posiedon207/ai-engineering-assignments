import { HttpError, findOr404, requireText } from "../lib/http.js";
import AnswerReview from "../models/AnswerReview.js";
import InterviewProfile from "../models/InterviewProfile.js";
import PracticeSet from "../models/PracticeSet.js";
import { RUBRIC_NAMES } from "../prompts/evaluator.js";
import { evaluateAnswer, generateQuestions } from "../services/interview.service.js";

export async function generatePractice(req, res) {
  const { profileId, questionCount } = req.body ?? {};
  if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 10)
    throw new HttpError(400, "questionCount must be a whole number from 1 to 10");
  const profile = await findOr404(InterviewProfile, profileId, "Profile");

  const questionsText = await generateQuestions(profile, questionCount);
  res.status(201).json(await PracticeSet.create({ profileId: profile._id, questionsText }));
}

export async function reviewAnswer(req, res) {
  const { profileId, rubric = "conceptual" } = req.body ?? {};
  const question = requireText(req.body?.question, "question", 2000);
  const answer = requireText(req.body?.answer, "answer", 10_000);
  if (!RUBRIC_NAMES.includes(rubric)) throw new HttpError(400, `rubric must be one of: ${RUBRIC_NAMES.join(", ")}`);
  const profile = await findOr404(InterviewProfile, profileId, "Profile");

  const feedback = await evaluateAnswer(profile, question, answer, rubric);
  res.status(201).json(await AnswerReview.create({ profileId: profile._id, question, answer, rubric, feedback }));
}
