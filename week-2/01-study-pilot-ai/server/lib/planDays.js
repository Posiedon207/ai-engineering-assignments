import { HttpError } from "./httpError.js";

const DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_PLAN_DAYS = 30;

const utcMidnight = (date) => Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

/** Calendar days from now to the deadline in UTC, counting both. Throws 400 if a plan is not possible. */
export function planDays(deadline, now = new Date()) {
  const days = (utcMidnight(deadline) - utcMidnight(now)) / DAY_MS + 1;
  if (days < 1) throw new HttpError(400, "Study goal deadline has already passed");
  if (days > MAX_PLAN_DAYS) throw new HttpError(400, `AI plans support up to ${MAX_PLAN_DAYS} days`);
  return days;
}
