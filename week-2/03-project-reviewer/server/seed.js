// Adds a sample rubric and submission (synthetic data). Safe to run more than once.
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Rubric from "./models/Rubric.js";
import Submission from "./models/Submission.js";

await connectDB();
const title = "Express REST API";
if (!(await Rubric.exists({ title }))) {
  const rubric = await Rubric.create({
    title,
    assignmentInstructions: "Build a REST API for a todo list with Express and MongoDB. Validate input and handle errors.",
    criteria: [
      { name: "Functionality", description: "Create, read, update and delete work as described." },
      { name: "Validation", description: "Invalid input is rejected with a 400 before any database write." },
      { name: "Error handling", description: "Failures return a suitable status without leaking internal details." },
      { name: "Code organization", description: "Routes, controllers and models are separated and readable." },
    ],
  });
  await Submission.create({
    rubricId: rubric._id,
    projectName: "Sample Todo API",
    summary: "A todo API with full CRUD. All input is validated and every error is handled.",
    codeExcerpt: `router.post("/todos", async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "title is required" });
  const todo = await Todo.create({ title });
  res.status(201).json(todo);
});`,
  });
}
console.log("Rubrics:", await Rubric.countDocuments(), "Submissions:", await Submission.countDocuments());
await mongoose.disconnect();
