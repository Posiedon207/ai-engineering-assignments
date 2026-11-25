import { start } from "../shared/http.js";
import { createLlm } from "../shared/llm.js";
import { createApp } from "./app.js";

start(createApp({ llm: createLlm() }), 8102, "/interview/evaluate");
