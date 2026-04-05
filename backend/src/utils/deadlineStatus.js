const DEADLINE_SOON_WINDOW_MS = 6 * 60 * 60 * 1000; // 6 hours

/**
 * Compute deadline status from a raw deadline value.
 *
 * Rules:
 *   no deadline          → "missing_deadline"
 *   deadline < now       → "deadline_missed"
 *   deadline ≤ now + 6h  → "deadline_soon"
 *   else                 → "normal"
 *
 * @param {Date|string|null} deadline
 * @returns {"missing_deadline"|"deadline_missed"|"deadline_soon"|"normal"}
 */
const computeDeadlineStatus = (deadline) => {
  if (!deadline) return 'missing_deadline';

  const deadlineMs = new Date(deadline).getTime();
  const now        = Date.now();

  if (deadlineMs < now)                             return 'deadline_missed';
  if (deadlineMs <= now + DEADLINE_SOON_WINDOW_MS)  return 'deadline_soon';
  return 'normal';
};

module.exports = { computeDeadlineStatus };
