import test from "node:test";
import assert from "node:assert/strict";
import { createTextGenerator } from "./gemini.js";
import { removeUnretrievedLinks } from "./sources.js";

test("text generator sends system and user text separately and returns only the text", async () => {
  let request;
  const ai = { models: { generateContent: async (r) => ((request = r), { text: " Hello \n", usageMetadata: {} }) } };
  const generate = createTextGenerator(ai, "some-model");
  assert.equal(await generate({ system: "rules", user: "data" }), "Hello");
  assert.equal(request.model, "some-model");
  assert.equal(request.contents, "data");
  assert.equal(request.config.systemInstruction, "rules");
});

test("links that were not retrieved are removed, retrieved ones are kept", () => {
  const text = "See [Jobs](https://jobs.example/a), https://jobs.example/a. And https://made-up.example/x.";
  const out = removeUnretrievedLinks(text, ["https://jobs.example/a"]);
  assert.equal(out, "See [Jobs](https://jobs.example/a), https://jobs.example/a. And [unverified link removed].");
});

test("retrieved links containing parentheses survive", () => {
  const url = "https://en.example/wiki/React_(software)";
  assert.equal(removeUnretrievedLinks(`Source: ${url}`, [url]), `Source: ${url}`);
});
