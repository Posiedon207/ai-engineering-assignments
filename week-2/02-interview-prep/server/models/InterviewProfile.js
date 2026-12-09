import mongoose from "mongoose";

export const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"];

const schema = new mongoose.Schema(
  {
    role: { type: String, required: [true, "role is required"], trim: true, maxlength: 120 },
    experienceLevel: {
      type: String,
      required: [true, "experienceLevel is required"],
      enum: { values: EXPERIENCE_LEVELS, message: `experienceLevel must be one of: ${EXPERIENCE_LEVELS.join(", ")}` },
    },
    topics: {
      type: [{ type: String, trim: true, maxlength: 100 }],
      validate: {
        validator: (topics) => topics.length > 0 && topics.length <= 20 && topics.every((t) => t?.length > 0),
        message: "topics must contain 1 to 20 non-empty topics",
      },
    },
  },
  { timestamps: true },
);

export default mongoose.model("InterviewProfile", schema);
