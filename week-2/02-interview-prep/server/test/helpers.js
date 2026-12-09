process.env.GEMINI_API_KEY ||= "not-used-in-tests";
import { once } from "node:events";
import { mock } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

const { llm } = await import("../services/llm.service.js");
const { createApp } = await import("../app.js");

// Real Express app and real MongoDB. Only the Gemini call is replaced.
export const gemini = mock.method(llm, "invoke", async () => ({ text: "Generated text" }));

export async function startTestServer() {
  const mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  const server = createApp().listen(0);
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}/api`;
  return {
    async request(method, path, body) {
      const res = await fetch(base + path, {
        method,
        headers: { "Content-Type": "application/json" },
        ...(body !== undefined && { body: JSON.stringify(body) }),
      });
      return { status: res.status, body: res.status === 204 ? null : await res.json() };
    },
    async stop() {
      server.close();
      await mongoose.disconnect();
      await mongo.stop();
    },
  };
}
