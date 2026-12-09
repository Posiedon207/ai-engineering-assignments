import "dotenv/config";
import { ChatGoogle } from "@langchain/google";
import { HttpError } from "../lib/http.js";

if (!process.env.GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and fill it in.");

export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.3,
  maxOutputTokens: 4000,
  maxRetries: 2,
});

/** One stateless model call. Returns non-empty text or throws a 502, so callers only ever save good output. */
export async function askModel(system, user) {
  let text;
  try {
    const message = await llm.invoke([
      { role: "system", content: system },
      { role: "user", content: user },
    ]);
    text = message.text?.trim();
  } catch (error) {
    console.error("Model call failed:", error.message);
    throw new HttpError(502, "The AI service is unavailable. Please try again.");
  }
  if (!text) throw new HttpError(502, "The AI service returned an empty answer. Please try again.");
  return text;
}
