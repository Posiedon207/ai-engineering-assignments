import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    rubricId: { type: mongoose.Schema.Types.ObjectId, ref: "Rubric", required: true },
    projectName: { type: String, required: true },
    summary: { type: String, required: true },
    codeExcerpt: { type: String, default: "" },
    status: { type: String, enum: ["pending", "reviewed"], default: "pending" },
  },
  { timestamps: true },
);

export default mongoose.model("Submission", schema);
