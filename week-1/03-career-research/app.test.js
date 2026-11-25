import test from "node:test";
import assert from "node:assert/strict";
import { fakeModel } from "@langchain/core/testing";
import { createApp } from "./app.js";
import { post, ai, fakeSearch } from "../shared/test-helpers.js";

const valid = {
  targetRole: "Backend Developer",
  currentSkills: ["JavaScript", "Node.js"],
  experienceLevel: "Fresher",
  location: "India",
};
const found = { results: [{ title: "Backend job", url: "https://jobs.example/1", content: "Needs SQL" }] };
const searchCall = [{ name: "tavily_search", args: { query: "backend developer India" } }];

function setup(model, result = found) {
  const { search, queries } = fakeSearch(result);
  const app = createApp({ llm: model, searchTool: search });
  return { queries, send: (body) => post(app, "/career/analyze", body) };
}

test("searches, then returns only the final text", async () => {
  const { send, queries } = setup(fakeModel().respondWithTools(searchCall).respond(ai("Learn SQL. https://jobs.example/1")));
  assert.deepEqual(await send(valid), { status: 200, body: { response: "Learn SQL. https://jobs.example/1" } });
  assert.deepEqual(queries, ["backend developer India"]);
});

test("a link the search never returned is removed", async () => {
  const { send } = setup(fakeModel().respondWithTools(searchCall).respond(ai("See https://invented.example/job")));
  assert.equal((await send(valid)).body.response, "See [unverified link removed]");
});

test("502 when the search fails, rather than an ungrounded answer", async () => {
  const { send } = setup(fakeModel().respondWithTools(searchCall).respond(ai("Trust me")), { error: "no results" });
  const res = await send(valid);
  assert.equal(res.status, 502);
  assert.match(res.body.error, /search/i);
});

test("502 when the model answers without searching at all", async () => {
  assert.equal((await setup(fakeModel().respond(ai("From memory"))).send(valid)).status, 502);
});

test("the profile reaches the agent, with a four-week default", async () => {
  const model = fakeModel().respondWithTools(searchCall).respond(ai("ok"));
  await setup(model).send(valid);
  const profile = JSON.parse(model.calls[0].messages.find((m) => m.type === "human").text);
  assert.deepEqual(profile, { ...valid, weeksAvailable: 4 });
});

test("bonus: weeksAvailable overrides the default", async () => {
  const model = fakeModel().respondWithTools(searchCall).respond(ai("ok"));
  assert.equal((await setup(model).send({ ...valid, weeksAvailable: 8 })).status, 200);
  assert.equal(JSON.parse(model.calls[0].messages.find((m) => m.type === "human").text).weeksAvailable, 8);
});

test("an empty skills array is allowed", async () => {
  const model = fakeModel().respondWithTools(searchCall).respond(ai("ok"));
  assert.equal((await setup(model).send({ ...valid, currentSkills: [] })).status, 200);
});

for (const [name, change] of Object.entries({
  "missing target role": { targetRole: undefined },
  "blank location": { location: " " },
  "missing experience level": { experienceLevel: undefined },
  "skills as a string": { currentSkills: "React" },
  "non-string skill": { currentSkills: ["React", 3] },
  "zero weeks": { weeksAvailable: 0 },
  "fractional weeks": { weeksAvailable: 2.5 },
}))
  test(`400 without a model call: ${name}`, async () => {
    const model = fakeModel();
    assert.equal((await setup(model).send({ ...valid, ...change })).status, 400);
    assert.equal(model.callCount, 0);
  });
