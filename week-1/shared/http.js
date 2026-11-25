import express from "express";

export const isText = (value) => typeof value === "string" && value.trim().length > 0;

// An upstream problem that is safe to describe to the client.
export class UpstreamError extends Error {}

/**
 * Builds an app with one AI endpoint. addRoutes(app) can add others.
 * validate(body) returns an error message, or nothing when the body is fine.
 * respond(body) returns the final text. It is never called for an invalid body.
 */
export function createEndpoint({ path, validate, respond, addRoutes }) {
  const app = express();
  app.use(express.json());

  app.post(path, async (req, res) => {
    const body = req.body ?? {};
    const problem = validate(body);
    if (problem) return res.status(400).json({ error: problem });

    try {
      const response = await respond(body);
      if (!isText(response)) throw new UpstreamError("The AI service returned an empty answer");
      return res.json({ response: response.trim() });
    } catch (error) {
      console.error(`${path} failed:`, error.message);
      return res.status(502).json({ error: error instanceof UpstreamError ? error.message : "AI service failed" });
    }
  });

  addRoutes?.(app);
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((error, req, res, next) => {
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    res.status(status).json({ error: status === 500 ? "Server error" : "Invalid request body" });
  });
  return app;
}

export const validatePrompt = ({ prompt }) => (isText(prompt) ? undefined : "A non-empty prompt is required");

export function start(app, defaultPort, path) {
  const port = process.env.PORT || defaultPort;
  app.listen(port, () => console.log(`POST http://localhost:${port}${path}`));
}
