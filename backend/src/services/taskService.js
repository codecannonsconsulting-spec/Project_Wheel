const db = require('../db/pool');

// ─── Create ────────────────────────────────────────────────────────────────

/**
 * Insert a new task.
 * @param {{ pillar_id, title, details?, deadline?, user_id? }} data
 */
const createTask = async ({ pillar_id, title, details, deadline, user_id }) => {
  const sql = `
    INSERT INTO tasks (pillar_id, title, details, deadline, user_id)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `;
  const { rows } = await db.query(sql, [
    pillar_id,
    title,
    details  || null,
    deadline || null,
    user_id  || null,
  ]);
  return rows[0];
};

// ─── Read ───────────────────────────────────────────────────────────────────

/**
 * Fetch all tasks for a given pillar, ordered by creation time.
 * Deadline status is computed in the application layer to stay DRY
 * (single source of truth in computeDeadlineStatus util).
 */
const getTasksByPillar = async (pillarId) => {
  const sql = `
    SELECT
      t.id,
      t.pillar_id,
      t.user_id,
      t.title,
      t.details,
      t.deadline,
      t.completed,
      t.created_at
    FROM tasks t
    WHERE t.pillar_id = $1
    ORDER BY
      t.completed ASC,
      (t.deadline IS NULL) ASC,
      t.deadline ASC,
      t.created_at ASC
  `;
  const { rows } = await db.query(sql, [pillarId]);
  return rows;
};

/**
 * Fetch a single task by id.
 */
const getTaskById = async (id) => {
  const { rows } = await db.query('SELECT * FROM tasks WHERE id = $1', [id]);
  return rows[0] || null;
};

// ─── Update ─────────────────────────────────────────────────────────────────

/**
 * Partially update a task.
 * Only supplied fields are mutated; updated_at is handled by the DB trigger.
 *
 * @param {string} id   Task UUID
 * @param {{ title?, details?, deadline?, completed? }} fields
 */
const updateTask = async (id, fields) => {
  const allowed  = ['title', 'details', 'deadline', 'completed'];
  const updates  = [];
  const values   = [];
  let   paramIdx = 1;

  for (const key of allowed) {
    if (key in fields) {
      updates.push(`${key} = $${paramIdx++}`);
      values.push(fields[key]);
    }
  }

  if (updates.length === 0) return null; // nothing to update

  values.push(id); // final param for WHERE

  const sql = `
    UPDATE tasks
    SET    ${updates.join(', ')}
    WHERE  id = $${paramIdx}
    RETURNING *
  `;
  const { rows } = await db.query(sql, values);
  return rows[0] || null;
};

/**
 * Toggle task completion by id.
 */
const toggleTask = async (id) => {
  const sql = `
    UPDATE tasks
    SET completed = NOT completed
    WHERE id = $1
    RETURNING *
  `;
  const { rows } = await db.query(sql, [id]);
  return rows[0] || null;
};

// ─── Delete ──────────────────────────────────────────────────────────────────

/**
 * Delete a task by id.
 * @returns {boolean} true if a row was deleted
 */
const deleteTask = async (id) => {
  const { rowCount } = await db.query('DELETE FROM tasks WHERE id = $1', [id]);
  return rowCount > 0;
};

module.exports = {
  createTask,
  getTasksByPillar,
  getTaskById,
  updateTask,
  toggleTask,
  deleteTask
};
