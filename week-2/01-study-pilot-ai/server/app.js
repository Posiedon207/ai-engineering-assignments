import express from "express";
import cors from "cors";
import { HttpError } from "./lib/httpError.js";
import goals from "./routes/goals.js";
import plans from "./routes/plans.js";
import ai from "./routes/ai.js";

export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
  app.use(express.json({ limit: "250kb" }));
  app.get("/", (req, res) => res.json({ message: "StudyPilot API is running" }));
  app.use("/api/goals", goals);
  app.use("/api/plans", plans);
  app.use("/api/ai", ai);
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((err, req, res, next) => {
    if (err instanceof HttpError)
      return res.status(err.status).json({ error: err.message });
    if (
      err.name === "ValidationError" ||
      err.name === "CastError" ||
      err.status === 400
    )
      return res.status(400).json({ error: err.message });
    console.error(err.name);
    res.status(500).json({ error: "Server error" });
  });
  return app;
}
