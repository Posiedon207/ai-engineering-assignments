import mongoose from "mongoose";

const criterion = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Every criterion needs a name"], trim: true, maxlength: 120 },
    description: { type: String, required: [true, "Every criterion needs a description"], trim: true, maxlength: 1000 },
  },
  { _id: false },
);

const schema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "title is required"], trim: true, maxlength: 200 },
    assignmentInstructions: { type: String, required: [true, "assignmentInstructions is required"], trim: true, maxlength: 10_000 },
    criteria: {
      type: [criterion],
      validate: { validator: (c) => c.length >= 1 && c.length <= 20, message: "criteria must contain 1 to 20 criteria" },
    },
  },
  { timestamps: true },
);

export default mongoose.model("Rubric", schema);
