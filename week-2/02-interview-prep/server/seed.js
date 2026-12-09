// Adds two sample profiles (synthetic data). Safe to run more than once.
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import InterviewProfile from "./models/InterviewProfile.js";

const samples = [
  { role: "Frontend Developer", experienceLevel: "Intermediate", topics: ["JavaScript", "React", "browser APIs"] },
  { role: "Backend Developer", experienceLevel: "Beginner", topics: ["Node.js", "Express", "MongoDB"] },
];

await connectDB();
for (const sample of samples)
  if (!(await InterviewProfile.exists({ role: sample.role, experienceLevel: sample.experienceLevel })))
    await InterviewProfile.create(sample);
console.log("Profiles in database:", await InterviewProfile.countDocuments());
await mongoose.disconnect();
