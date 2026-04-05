const db = require('../db/pool');
const { computeDeadlineStatus } = require('../utils/deadlineStatus');

/**
 * Returns dashboard data for all goals in a single SQL round-trip.
 *
 * For each pillar we compute in Postgres:
 *   • total_tasks
 *   • completed_tasks
 *   • nearest_deadline  (MIN deadline across incomplete tasks)
 *
 * Progress and deadline_status are derived in JS (business logic stays
 * in application code, not scattered across SQL).
 */
const getDashboard = async () => {
  const sql = `
    SELECT
      g.id                                            AS goal_id,
      g.title                                         AS goal_title,
      g.color                                         AS goal_color,
      COUNT(t.id)::int                                AS total_tasks,
      COUNT(t.id) FILTER (WHERE t.completed = TRUE)::int
                                                      AS completed_tasks,
      MIN(t.deadline)   FILTER (WHERE t.completed = FALSE AND t.deadline IS NOT NULL)
                                                      AS nearest_deadline
    FROM  goals g
    LEFT JOIN tasks t ON t.pillar_id = g.id
    GROUP BY g.id, g.title, g.color
    ORDER BY g.created_at DESC
  `;

  const { rows } = await db.query(sql);

  return rows.map((row) => {
    const total     = row.total_tasks;
    const completed = row.completed_tasks;
    const progress  = total > 0 ? parseFloat((completed / total).toFixed(4)) : 0;

    return {
      goal_id:          row.goal_id,
      goal_title:       row.goal_title,
      goal_color:       row.goal_color,
      total_tasks:      total,
      completed_tasks:  completed,
      progress,                                          // 0.0 – 1.0
      nearest_deadline: row.nearest_deadline || null,
      deadline_status:  computeDeadlineStatus(row.nearest_deadline),
    };
  });
};

module.exports = { getDashboard };
