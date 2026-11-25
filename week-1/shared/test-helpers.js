import { once } from "node:events";
import { AIMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";
import { z } from "zod";

// Sends a real HTTP request to the app on a temporary port.
export async function post(app, path, body) {
  const server = app.listen(0);
  await once(server, "listening");
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  } finally {
    server.close();
  }
}

export const ai = (text) => new AIMessage(text);

// Stands in for Tavily: same name and result shape, no network.
export function fakeSearch(result) {
  const queries = [];
  const search = tool(
    async ({ query }) => {
      queries.push(query);
      return JSON.stringify(result);
    },
    { name: "tavily_search", description: "Search the web", schema: z.object({ query: z.string() }) },
  );
  return { search, queries };
}

// The tool results the model was shown on its most recent turn.
export function toolResultsSeenBy(model) {
  return model.calls.at(-1).messages.filter((m) => m.type === "tool").map((m) => JSON.parse(m.content));
}
