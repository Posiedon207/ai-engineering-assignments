// Native Gemini SDK (assignment 01).
import { GoogleGenAI } from "@google/genai";
import { modelName, requireEnv } from "./config.js";

export function createTextGenerator(ai, model) {
  return async ({ system, user }) => {
    const result = await ai.models.generateContent({
      model,
      contents: user,
      config: { systemInstruction: system, temperature: 0.3 },
    });
    return (result.text ?? "").trim();
  };
}

// Called once at startup, so one client is reused for every request.
export const createGeminiGenerator = () =>
  createTextGenerator(
    new GoogleGenAI({ apiKey: requireEnv("GEMINI_API_KEY"), httpOptions: { timeout: 30_000 } }),
    modelName,
  );
