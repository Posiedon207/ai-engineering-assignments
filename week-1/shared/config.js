import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

// Load week-1/.env no matter which folder the command is run from.
dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)), quiet: true });

export function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing ${name}. Copy .env.example to .env and fill it in.`);
  return value;
}

export const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
