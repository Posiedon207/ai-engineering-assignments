import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { budgetStatus, categoryExpenses, expenseBreakdown, monthlyBudget, totalExpenses } from "./expenses.js";

const inr = (data) => JSON.stringify({ currency: "INR", ...data });

export const createExpenseTools = ({ expenses, propose }) => [
  tool(async () => inr({ total: totalExpenses(expenses) }), {
    name: "get_total_expenses",
    description: "Total amount spent this month across all categories.",
    schema: z.object({}),
  }),
  tool(async ({ category }) => inr(categoryExpenses(expenses, category)), {
    name: "get_category_expenses",
    description: "Amount spent in one category. Returns found: false if nothing is recorded under that category.",
    schema: z.object({ category: z.string().describe("One category name, for example food or travel") }),
  }),
  tool(async () => inr({ categories: expenseBreakdown(expenses) }), {
    name: "get_expense_breakdown",
    description:
      "Spending grouped by category, highest first. Use it to compare categories, find the highest, or suggest savings.",
    schema: z.object({}),
  }),
  tool(async ({ proposedAmount }) => inr(budgetStatus(expenses, monthlyBudget, proposedAmount)), {
    name: "get_budget_status",
    description:
      "Monthly budget, amount spent and remaining balance. For 'can I spend X more?', pass proposedAmount to get the exact effect on the budget.",
    schema: z.object({
      proposedAmount: z.number().positive().optional().describe("Optional extra spend being considered, in INR"),
    }),
  }),
  tool(async (input) => inr({ saved: false, status: "waiting for the user to confirm", ...propose(input) }), {
    name: "add_expense",
    description:
      "Prepare a new expense when the user asks to add one. This does not save it: the user must confirm it separately.",
    schema: z.object({
      category: z.string().trim().min(1).describe("Category, for example food"),
      amount: z.number().positive().describe("Amount in INR, greater than zero"),
    }),
  }),
];
