import { randomUUID } from "node:crypto";

/**
 * Holds proposed expenses until the user confirms them. The agent can only call propose().
 * Everything is in memory, so saved and pending expenses both reset when the server restarts.
 */
export function createLedger(startingExpenses) {
  const expenses = [...startingExpenses];
  const pending = new Map();

  return {
    expenses,
    propose({ category, amount }) {
      const confirmationId = randomUUID();
      const proposal = { category: category.trim().toLowerCase(), amount };
      pending.set(confirmationId, proposal);
      return { ...proposal, confirmationId };
    },
    // Returns the saved expense, or undefined if the ID is unknown or was already used.
    confirm(confirmationId) {
      const proposal = pending.get(confirmationId);
      if (!proposal) return undefined;
      pending.delete(confirmationId);
      const expense = { id: Math.max(0, ...expenses.map((e) => e.id)) + 1, ...proposal };
      expenses.push(expense);
      return expense;
    },
  };
}
