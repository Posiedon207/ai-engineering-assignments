// Starter data from the assignment: one simulated month, all amounts in INR.
export const expenses = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];
export const monthlyBudget = 20000;

export const totalExpenses = (list) => list.reduce((sum, e) => sum + e.amount, 0);

export function expenseBreakdown(list) {
  const totals = new Map();
  for (const { category, amount } of list) totals.set(category, (totals.get(category) ?? 0) + amount);
  return [...totals].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
}

export function categoryExpenses(list, category) {
  const wanted = category.trim().toLowerCase();
  const matching = list.filter((e) => e.category === wanted);
  if (!matching.length)
    return { found: false, category: wanted, recordedCategories: expenseBreakdown(list).map((c) => c.category) };
  return { found: true, category: wanted, amount: totalExpenses(matching) };
}

export function budgetStatus(list, budget, proposedAmount) {
  const spent = totalExpenses(list);
  const remaining = budget - spent;
  const status = { budget, spent, remaining };
  if (proposedAmount !== undefined) {
    const remainingAfter = remaining - proposedAmount;
    status.proposed = {
      amount: proposedAmount,
      withinBudget: remainingAfter >= 0,
      remainingAfter,
      exceedsBy: Math.max(0, -remainingAfter),
    };
  }
  return status;
}
