import cors from "cors";
import express from "express";
import { errorHandler, notFound } from "./lib/http.js";
import routes from "./routes/index.js";

export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5175" }));
  app.use(express.json({ limit: "100kb" }));
  app.use("/api", routes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
