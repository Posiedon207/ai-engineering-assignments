import { gemini, startTestServer } from "./helpers.js";
import { after, before, beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";

const UNKNOWN_ID = "64b000000000000000000000";
const daysFromToday = (n) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

let api, goal;
const preview = (goalId = goal._id.toString(), extra) => api.request("POST", "/plans/preview", { goalId, ...extra });
const confirm = (body) => api.request("POST", "/plans/confirm", body);

before(async () => { api = await startTestServer(); });
after(() => api.stop());
beforeEach(async () => {
  await Promise.all([StudyGoal.deleteMany(), StudyPlan.deleteMany()]);
  gemini.mock.resetCalls();
  gemini.mock.mockImplementation(async () => ({ text: "Day 1: Hooks" }));
  goal = await StudyGoal.create({
    subject: "React", topics: ["Hooks", "Routing", "Redux"], deadline: daysFromToday(4), hoursPerDay: 1.5, proficiency: "Beginner",
  });
});

test("preview returns the budget and draft, and saves nothing", async () => {
  const { status, body } = await preview();
  assert.equal(status, 200);
  assert.equal(body.goalId, goal._id.toString());
  assert.equal(body.days, 5);
  assert.equal(body.availableHours, 7.5);
  assert.equal(body.goalVersion, goal.updatedAt.toISOString());
  assert.equal(body.generatedPlan, "Day 1: Hooks");
  await preview(); // regenerate
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("the prompt uses the stored goal, not numbers sent by the client", async () => {
  const { body } = await preview(undefined, { hoursPerDay: 20, deadline: daysFromToday(1) });
  assert.equal(body.availableHours, 7.5);
  const prompt = gemini.mock.calls[0].arguments[0].at(-1).content;
  for (const s of ["Hooks, Routing, Redux", "Beginner", "Hours Per Day: 1.5", "Total Available Hours: 7.5", daysFromToday(4)])
    assert.ok(prompt.includes(s), s);
});

for (const [name, offset] of [["past", -1], ["more than 30 days away", 30]])
  test(`400 without a model call when the deadline is ${name}`, async () => {
    await StudyGoal.updateOne({ _id: goal._id }, { deadline: daysFromToday(offset) });
    assert.equal((await preview()).status, 400);
    assert.equal(gemini.mock.callCount(), 0);
  });

test("400 for an invalid goal ID and 404 for an unknown one, on both endpoints", async () => {
  const draft = { goalVersion: goal.updatedAt.toISOString(), generatedPlan: "x" };
  for (const bad of ["nope", "123456789012", 5, undefined]) {
    assert.equal((await api.request("POST", "/plans/preview", { goalId: bad })).status, 400);
    assert.equal((await confirm({ ...draft, goalId: bad })).status, 400);
  }
  assert.equal((await preview(UNKNOWN_ID)).status, 404);
  assert.equal((await confirm({ ...draft, goalId: UNKNOWN_ID })).status, 404);
  assert.equal((await api.request("POST", "/plans/preview")).status, 400);
});

test("502 when the model fails or answers with nothing", async () => {
  gemini.mock.mockImplementation(async () => { throw new Error("secret detail"); });
  const failed = await preview();
  assert.equal(failed.status, 502);
  assert.ok(!failed.body.error.includes("secret"));
  gemini.mock.mockImplementation(async () => ({ text: "  " }));
  assert.equal((await preview()).status, 502);
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("confirm saves exactly the approved text without calling the model again", async () => {
  const { body: p } = await preview();
  gemini.mock.resetCalls();
  const { status, body } = await confirm({ goalId: p.goalId, goalVersion: p.goalVersion, generatedPlan: "Day 1: Hooks, edited" });
  assert.equal(status, 201);
  assert.equal(body.source, "ai");
  assert.equal(body.goalId, p.goalId);
  assert.equal(body.generatedPlan, "Day 1: Hooks, edited");
  assert.equal(await StudyPlan.countDocuments(), 1);
  assert.equal(gemini.mock.callCount(), 0);
});

test("409 when the goal was edited after the preview", async () => {
  const { body: p } = await preview();
  await api.request("PATCH", `/goals/${p.goalId}`, { hoursPerDay: 3 });
  assert.equal((await confirm(p)).status, 409);
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("confirm checks the deadline again", async () => {
  const { body: p } = await preview();
  await StudyGoal.updateOne({ _id: goal._id }, { deadline: daysFromToday(-1) }, { timestamps: false });
  assert.equal((await confirm(p)).status, 400);
});

test("400 for a blank, oversized or non-text plan and for a bad version", async () => {
  const { body: p } = await preview();
  for (const change of [{ generatedPlan: "  " }, { generatedPlan: "x".repeat(50_001) }, { generatedPlan: 7 }, { goalVersion: "yesterday" }, { goalVersion: undefined }])
    assert.equal((await confirm({ ...p, ...change })).status, 400, JSON.stringify(change).slice(0, 60));
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("bonus: confirming the same preview twice, even at once, saves one plan", async () => {
  const { body: p } = await preview();
  assert.ok(p.previewId);
  const statuses = (await Promise.all([confirm(p), confirm(p)])).map((r) => r.status).sort();
  assert.deepEqual(statuses, [201, 409]);
  assert.equal(await StudyPlan.countDocuments(), 1);
});

test("plans without a previewId do not collide with each other", async () => {
  for (const title of ["One", "Two"])
    assert.equal((await api.request("POST", "/plans", { goalId: goal._id, title })).status, 201);
});

test("500 for a database error", async () => {
  const broken = mock.method(StudyPlan, "create", async () => { throw new Error("disk full"); });
  const { body: p } = await preview();
  const res = await confirm(p);
  broken.mock.restore();
  assert.equal(res.status, 500);
  assert.equal(res.body.error, "Server error");
});
