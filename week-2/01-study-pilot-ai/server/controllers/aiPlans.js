import { randomUUID } from "node:crypto";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";
import { HttpError } from "../lib/httpError.js";
import { planDays } from "../lib/planDays.js";
import { generateStudyPlan } from "../services/planner.service.js";

const MAX_PLAN_LENGTH = 50_000; // same limit as the StudyPlan model

async function findGoal(goalId) {
  if (typeof goalId !== "string" || !/^[0-9a-f]{24}$/i.test(goalId))
    throw new HttpError(400, "A valid goal ID is required");
  const goal = await StudyGoal.findById(goalId);
  if (!goal) throw new HttpError(404, "Study goal not found");
  return goal;
}

// Generates a draft. Nothing is written to the database here.
export async function previewPlan(req, res) {
  const goal = await findGoal(req.body?.goalId);
  const days = planDays(goal.deadline);

  let generatedPlan;
  try {
    generatedPlan = await generateStudyPlan(goal, days);
  } catch (error) {
    console.error("Plan generation failed:", error.message);
    throw new HttpError(502, "The AI service could not generate a plan. Please try again.");
  }

  res.json({
    goalId: goal.id,
    days,
    availableHours: days * goal.hoursPerDay,
    goalVersion: goal.updatedAt.toISOString(),
    generatedPlan,
    previewId: randomUUID(),
  });
}

// Saves the draft the student approved. The model is not called again.
export async function confirmPlan(req, res) {
  const { goalId, goalVersion, generatedPlan, previewId } = req.body ?? {};
  if (typeof generatedPlan !== "string" || !generatedPlan.trim())
    throw new HttpError(400, "The plan text cannot be empty");
  if (generatedPlan.length > MAX_PLAN_LENGTH)
    throw new HttpError(400, `The plan text cannot be longer than ${MAX_PLAN_LENGTH} characters`);
  if (typeof goalVersion !== "string" || Number.isNaN(Date.parse(goalVersion)))
    throw new HttpError(400, "The goalVersion from the preview is required");
  if (previewId !== undefined && (typeof previewId !== "string" || !previewId.trim() || previewId.length > 100))
    throw new HttpError(400, "previewId must be the value returned by the preview");

  const goal = await findGoal(goalId);
  if (goal.updatedAt.getTime() !== Date.parse(goalVersion))
    throw new HttpError(409, "This goal changed after the preview. Generate a new preview.");
  planDays(goal.deadline); // the deadline may have passed since the preview

  try {
    const plan = await StudyPlan.create({
      goalId: goal._id,
      title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
      generatedPlan,
      previewId,
      source: "ai",
    });
    res.status(201).json(plan);
  } catch (error) {
    // The unique index decides, so two simultaneous confirmations cannot both be saved.
    if (error.code === 11000) throw new HttpError(409, "This preview has already been saved");
    throw error;
  }
}
