import { findOr404 } from "../lib/http.js";
import AnswerReview from "../models/AnswerReview.js";
import InterviewProfile from "../models/InterviewProfile.js";
import PracticeSet from "../models/PracticeSet.js";

export async function createProfile(req, res) {
  const { role, experienceLevel, topics } = req.body ?? {};
  res.status(201).json(await InterviewProfile.create({ role, experienceLevel, topics }));
}

export async function listProfiles(req, res) {
  res.json(await InterviewProfile.find().sort({ createdAt: -1 }));
}

const listFor = (Model) => async (req, res) => {
  const profile = await findOr404(InterviewProfile, req.params.id, "Profile");
  res.json(await Model.find({ profileId: profile._id }).sort({ createdAt: -1 }));
};
export const listReviews = listFor(AnswerReview);
export const listPracticeSets = listFor(PracticeSet);
