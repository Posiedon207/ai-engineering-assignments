import test from "node:test";
import assert from "node:assert/strict";
import { planDays } from "../lib/planDays.js";

const at = (iso) => new Date(iso);

test("counts today and the deadline", () => {
  assert.equal(planDays(at("2026-12-13T00:00:00Z"), at("2026-12-09T10:00:00Z")), 5);
});
test("a deadline today is a one-day plan, even late in the UTC day", () => {
  assert.equal(planDays(at("2026-12-09T00:00:00Z"), at("2026-12-09T23:59:59Z")), 1);
});
test("30 days is allowed", () => {
  assert.equal(planDays(at("2027-01-07T00:00:00Z"), at("2026-12-09T00:00:00Z")), 30);
});
test("a past deadline and a 31-day plan are rejected with 400", () => {
  assert.throws(() => planDays(at("2026-12-08T23:59:59Z"), at("2026-12-09T00:00:00Z")), { status: 400, message: /passed/ });
  assert.throws(() => planDays(at("2027-01-08T00:00:00Z"), at("2026-12-09T00:00:00Z")), { status: 400, message: /30 days/ });
});
