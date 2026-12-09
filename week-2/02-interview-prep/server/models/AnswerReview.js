import mongoose from "mongoose";
import { RUBRIC_NAMES } from "../prompts/evaluator.js";

const schema = new mongoose.Schema(
  {
    profileId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewProfile", required: true, index: true },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    rubric: { type: String, enum: RUBRIC_NAMES, required: true },
    feedback: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export default mongoose.model("AnswerReview", schema);
