import { Router } from "express";
import { approveReview, createDraft, listReviews } from "../controllers/reviews.js";
import { createRubric, listRubrics } from "../controllers/rubrics.js";
import { createSubmission, listSubmissions } from "../controllers/submissions.js";

const router = Router();
router.route("/rubrics").get(listRubrics).post(createRubric);
router.route("/submissions").get(listSubmissions).post(createSubmission);
router.route("/submissions/:id/reviews").get(listReviews).post(createDraft);
router.patch("/reviews/:id/approve", approveReview);
export default router;
