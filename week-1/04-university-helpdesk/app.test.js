import test from "node:test";
import assert from "node:assert/strict";
import { fakeModel } from "@langchain/core/testing";
import { createApp } from "./app.js";
import { findUniversityInformation, universityTool } from "./university.js";
import { post, ai, toolResultsSeenBy } from "../shared/test-helpers.js";

const send = (llm, body) => post(createApp({ llm }), "/helpdesk/chat", body);
const lookup = (topic) => ({ name: "get_university_information", args: { topic } });

test("lookup ignores case and extra spaces", () => {
  assert.match(findUniversityInformation("  LIBRARY ").information, /8 AM to 10 PM/);
});

test("lookup reports an unknown topic and lists the known ones", () => {
  const result = findUniversityInformation("hostel wifi");
  assert.equal(result.found, false);
  assert.ok(result.availableTopics.includes("fees"));
});

test("tool rejects a non-string topic", async () => {
  await assert.rejects(universityTool.invoke({ topic: 5 }));
});

test("the agent runs the tool and returns only the final text", async () => {
  const llm = fakeModel().respondWithTools([lookup("library")]).respond(ai("Yes, until 10 PM."));
  assert.deepEqual(await send(llm, { prompt: "Can I enter the library at 9 PM?" }), {
    status: 200,
    body: { response: "Yes, until 10 PM." },
  });
  assert.match(toolResultsSeenBy(llm)[0].information, /10 PM/);
});

test("two topics in one question are both retrieved", async () => {
  const llm = fakeModel().respondWithTools([lookup("examination"), lookup("fees")]).respond(ai("Dec 15 and Dec 5"));
  await send(llm, { prompt: "When are exams and fees due?" });
  assert.deepEqual(toolResultsSeenBy(llm).map((r) => r.topic), ["examination", "fees"]);
});

test("policies are not in the system prompt, so the tool cannot be bypassed", async () => {
  const llm = fakeModel().respond(ai("ok"));
  await send(llm, { prompt: "hi" });
  const system = llm.calls[0].messages.find((m) => m.type === "system").text;
  for (const fact of ["75%", "December", "10 PM", "10%", "CGPA above"]) assert.ok(!system.includes(fact), fact);
});

test("400 for a blank prompt, 502 for a provider failure or empty answer", async () => {
  const unused = fakeModel();
  assert.equal((await send(unused, { prompt: " " })).status, 400);
  assert.equal(unused.callCount, 0);
  assert.equal((await send(fakeModel().alwaysThrow(new Error("down")), { prompt: "hi" })).status, 502);
  assert.equal((await send(fakeModel().respond(ai("")), { prompt: "hi" })).status, 502);
});
