import { HttpError, findOr404, requireText } from "../lib/http.js";
import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";

const MAX_CODE_LENGTH = 20_000;

export async function createSubmission(req, res) {
  const { rubricId, codeExcerpt = "" } = req.body ?? {};
  const projectName = requireText(req.body?.projectName, "projectName", 200);
  const summary = requireText(req.body?.summary, "summary", 5000);
  if (typeof codeExcerpt !== "string" || codeExcerpt.length > MAX_CODE_LENGTH)
    throw new HttpError(400, `codeExcerpt must be text of at most ${MAX_CODE_LENGTH} characters`);
  const rubric = await findOr404(Rubric, rubricId, "Rubric");

  res.status(201).json(await Submission.create({ rubricId: rubric._id, projectName, summary, codeExcerpt: codeExcerpt.trim() }));
}

export async function listSubmissions(req, res) {
  res.json(await Submission.find().populate("rubricId", "title").sort({ createdAt: -1 }));
}
