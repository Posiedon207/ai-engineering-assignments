import { HttpError, findOr404, requireId, requireText } from "../lib/http.js";
import Review from "../models/Review.js";
import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import { generateDraft } from "../services/review.service.js";

export async function createDraft(req, res) {
  const submission = await findOr404(Submission, req.params.id, "Submission");
  const rubric = await findOr404(Rubric, submission.rubricId.toString(), "Rubric");

  const draftFeedback = await generateDraft(rubric, submission);
  res.status(201).json(await Review.create({ submissionId: submission._id, draftFeedback }));
}

export async function listReviews(req, res) {
  const submission = await findOr404(Submission, req.params.id, "Submission");
  res.json(await Review.find({ submissionId: submission._id }).sort({ createdAt: -1 }));
}

export async function approveReview(req, res) {
  const id = requireId(req.params.id, "Review ID");
  const finalFeedback = requireText(req.body?.finalFeedback, "finalFeedback", 20_000);

  let review;
  try {
    // Matching on status makes check-and-approve one step, so two clicks cannot both succeed.
    review = await Review.findOneAndUpdate(
      { _id: id, status: "draft" },
      { status: "approved", finalFeedback },
      { returnDocument: "after" },
    );
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, "This submission already has an approved review");
    throw error;
  }

  const approved = review ?? (await findOr404(Review, id, "Review"));
  // Also runs on a repeat request, which repairs the status if an earlier attempt failed between the two writes.
  await Submission.updateOne({ _id: approved.submissionId }, { status: "reviewed" });
  if (!review) throw new HttpError(409, "This review has already been approved");
  res.json(review);
}
