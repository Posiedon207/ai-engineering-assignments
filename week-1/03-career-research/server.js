import { start } from "../shared/http.js";
import { createLlm, createSearchTool } from "../shared/llm.js";
import { createApp } from "./app.js";

start(createApp({ llm: createLlm(), searchTool: createSearchTool() }), 8103, "/career/analyze");
