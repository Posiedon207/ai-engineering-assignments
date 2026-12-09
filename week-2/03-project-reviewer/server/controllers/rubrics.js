import Rubric from "../models/Rubric.js";

export async function createRubric(req, res) {
  const { title, assignmentInstructions, criteria } = req.body ?? {};
  res.status(201).json(await Rubric.create({ title, assignmentInstructions, criteria }));
}

export async function listRubrics(req, res) {
  res.json(await Rubric.find().sort({ createdAt: -1 }));
}
