import { Router } from "express";
import { generatePractice, reviewAnswer } from "../controllers/practice.js";
import { createProfile, listPracticeSets, listProfiles, listReviews } from "../controllers/profiles.js";

const router = Router();
router.route("/profiles").get(listProfiles).post(createProfile);
router.get("/profiles/:id/reviews", listReviews);
router.get("/profiles/:id/practice-sets", listPracticeSets);
router.post("/practice/generate", generatePractice);
router.post("/practice/review", reviewAnswer);
export default router;
