// LangChain chat model and Tavily search (assignments 02-06).
import { ChatGoogle } from "@langchain/google";
import { TavilySearch } from "@langchain/tavily";
import { modelName, requireEnv } from "./config.js";

export const createLlm = () =>
  new ChatGoogle({
    model: modelName,
    apiKey: requireEnv("GEMINI_API_KEY"),
    temperature: 0.2,
    maxOutputTokens: 4000,
    maxRetries: 2,
  });

export const createSearchTool = () =>
  new TavilySearch({ tavilyApiKey: requireEnv("TAVILY_API_KEY"), maxResults: 5, topic: "general" });
