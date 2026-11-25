import test from "node:test";
import assert from "node:assert/strict";
import { fakeModel } from "@langchain/core/testing";
import { createApp } from "./app.js";
import { expenses, totalExpenses, categoryExpenses, expenseBreakdown, budgetStatus } from "./expenses.js";
import { post, ai, toolResultsSeenBy } from "../shared/test-helpers.js";

const send = (llm, body) => post(createApp({ llm }), "/expenses/chat", body);

test("total matches the reference table", () => assert.equal(totalExpenses(expenses), 13500));

test("breakdown matches the reference table, highest first", () => {
  assert.deepEqual(expenseBreakdown(expenses), [
    { category: "shopping", amount: 5500 },
    { category: "food", amount: 2200 },
    { category: "entertainment", amount: 2200 },
    { category: "travel", amount: 1800 },
    { category: "utilities", amount: 1800 },
  ]);
});

test("category lookup ignores case and spaces", () => {
  assert.deepEqual(categoryExpenses(expenses, " Food "), { found: true, category: "food", amount: 2200 });
});

test("unknown category is not-found, not zero", () => {
  const result = categoryExpenses(expenses, "rent");
  assert.equal(result.found, false);
  assert.equal(result.amount, undefined);
});

test("budget status, with and without a proposed purchase", () => {
  assert.deepEqual(budgetStatus(expenses, 20000), { budget: 20000, spent: 13500, remaining: 6500 });
  assert.deepEqual(budgetStatus(expenses, 20000, 8000).proposed, {
    amount: 8000, withinBudget: false, remainingAfter: -1500, exceedsBy: 1500,
  });
  assert.equal(budgetStatus(expenses, 20000, 6500).proposed.withinBudget, true);
});

test("no expenses, and a budget already exceeded", () => {
  assert.equal(totalExpenses([]), 0);
  assert.deepEqual(expenseBreakdown([]), []);
  assert.equal(budgetStatus([{ category: "food", amount: 150 }], 100).remaining, -50);
});

test("a combined question can use several tools and gets JavaScript totals", async () => {
  const llm = fakeModel()
    .respondWithTools([
      { name: "get_total_expenses", args: {} },
      { name: "get_category_expenses", args: { category: "food" } },
      { name: "get_expense_breakdown", args: {} },
      { name: "get_budget_status", args: { proposedAmount: 8000 } },
    ])
    .respond(ai("Shopping is highest; INR 6,500 left."));
  const res = await send(llm, { prompt: "Where do I spend most and what is left?" });
  assert.deepEqual(res, { status: 200, body: { response: "Shopping is highest; INR 6,500 left." } });
  const [total, food, breakdown, budget] = toolResultsSeenBy(llm);
  assert.equal(total.total, 13500);
  assert.equal(food.amount, 2200);
  assert.equal(breakdown.categories[0].category, "shopping");
  assert.equal(budget.proposed.exceedsBy, 1500);
});

test("400 for a missing prompt, 502 for a provider failure", async () => {
  const unused = fakeModel();
  assert.equal((await send(unused, {})).status, 400);
  assert.equal(unused.callCount, 0);
  assert.equal((await send(fakeModel().alwaysThrow(new Error("down")), { prompt: "hi" })).status, 502);
});

// Bonus: add_expense
const propose = (args) => fakeModel().respondWithTools([{ name: "add_expense", args }]).respond(ai("I have prepared that expense."));
const confirmationIdIn = (text) => text.match(/"confirmationId":"([^"]+)"/)?.[1];

function setupWithTotal(llm) {
  const app = createApp({ llm });
  return {
    chat: () => post(app, "/expenses/chat", { prompt: "Add INR 500 for food" }),
    confirm: (confirmationId) => post(app, "/expenses/confirm", { confirmationId }),
    async total() {
      llm.respondWithTools([{ name: "get_total_expenses", args: {} }]).respond(ai("ok"));
      await post(app, "/expenses/chat", { prompt: "total?" });
      return toolResultsSeenBy(llm).at(-1).total;
    },
  };
}

test("bonus: asking to add an expense changes nothing until it is confirmed", async () => {
  const { chat, confirm, total } = setupWithTotal(propose({ category: " Food ", amount: 500 }));
  const { status, body } = await chat();
  assert.equal(status, 200);
  assert.match(body.response, /INR 500 for food/);
  assert.equal(await total(), 13500);

  const saved = await confirm(confirmationIdIn(body.response));
  assert.equal(saved.status, 200);
  assert.match(saved.body.response, /INR 500.*food.*INR 14,000/);
  assert.equal(await total(), 14000);
});

test("bonus: a confirmation works once, even when sent twice together", async () => {
  const { chat, confirm, total } = setupWithTotal(propose({ category: "food", amount: 500 }));
  const id = confirmationIdIn((await chat()).body.response);
  const statuses = (await Promise.all([confirm(id), confirm(id)])).map((r) => r.status).sort();
  assert.deepEqual(statuses, [200, 404]);
  assert.equal(await total(), 14000);
});

test("bonus: 400 for a missing confirmation ID and 404 for an unknown one", async () => {
  const { confirm } = setupWithTotal(fakeModel());
  assert.equal((await confirm(undefined)).status, 400);
  assert.equal((await confirm("made-up")).status, 404);
});

for (const args of [{ category: "food", amount: -5 }, { category: "food", amount: 0 }, { category: " ", amount: 5 }, { category: "food", amount: "lots" }])
  test(`bonus: ${JSON.stringify(args)} never becomes a pending expense`, async () => {
    const { chat } = setupWithTotal(propose(args));
    const { status, body } = await chat();
    assert.equal(status, 200);
    assert.equal(confirmationIdIn(body.response), undefined);
  });

test("bonus: the starter data is not modified", () => assert.equal(totalExpenses(expenses), 13500));
