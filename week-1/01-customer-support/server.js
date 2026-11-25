import { createGeminiGenerator } from "../shared/gemini.js";
import { start } from "../shared/http.js";
import { createApp } from "./app.js";

start(createApp({ generateText: createGeminiGenerator() }), 8101, "/support/reply");
