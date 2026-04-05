const taskService               = require('../services/taskService');
const { computeDeadlineStatus } = require('../utils/deadlineStatus');
const { success, error }        = require('../utils/response');

// ─── Helpers ─────────────────────────────────────────────────────────────────

const attachDeadlineStatus = (task) => ({
  ...task,
  deadline_status: computeDeadlineStatus(task.deadline),
});

// ─── Controllers ─────────────────────────────────────────────────────────────

/**
 * POST /tasks
 * Body: { pillar_id, title, details?, deadline?, user_id? }
 */
const createTask = async (req, res, next) => {
  try {
    const { pillar_id, title, details, deadline, user_id } = req.body;

    if (!pillar_id)                      return error(res, 'pillar_id is required.', 400);
    if (!title || !title.trim())         return error(res, 'title is required.', 400);
    if (title.trim().length > 40)        return error(res, 'title must be 40 characters or fewer.', 400);

    if (deadline) {
      const d = new Date(deadline);
      if (isNaN(d.getTime()))            return error(res, 'deadline must be a valid ISO timestamp.', 400);
    }

    const task = await taskService.createTask({
      pillar_id,
      title: title.trim(),
      details: details?.trim() || null,
      deadline: deadline || null,
      user_id:  user_id  || null,
    });

    return success(res, attachDeadlineStatus(task), 201);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /tasks/item/:id  (must be registered before GET /:pillarId)
 */
const getTaskById = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.params.id);
    if (!task) return error(res, 'Task not found.', 404);
    return success(res, attachDeadlineStatus(task));
  } catch (err) {
    next(err);
  }
};

/**
 * GET /tasks/:pillarId
 */
const getTasksByPillar = async (req, res, next) => {
  try {
    const tasks = await taskService.getTasksByPillar(req.params.pillarId);
    return success(res, tasks.map(attachDeadlineStatus));
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /tasks/:id
 * Body (all optional): { title?, details?, deadline?, completed? }
 */
const updateTask = async (req, res, next) => {
  try {
    const { title, details, deadline, completed } = req.body;
    const fields = {};

    if (title !== undefined) {
      if (!title.trim())             return error(res, 'title cannot be empty.', 400);
      if (title.trim().length > 40)  return error(res, 'title must be 40 characters or fewer.', 400);
      fields.title = title.trim();
    }

    if (details !== undefined)   fields.details  = details?.trim() || null;

    if (deadline !== undefined) {
      if (deadline === null) {
        fields.deadline = null;
      } else {
        const d = new Date(deadline);
        if (isNaN(d.getTime()))      return error(res, 'deadline must be a valid ISO timestamp.', 400);
        fields.deadline = deadline;
      }
    }

    if (completed !== undefined) {
      if (typeof completed !== 'boolean') return error(res, 'completed must be a boolean.', 400);
      fields.completed = completed;
    }

    if (Object.keys(fields).length === 0) return error(res, 'No updatable fields provided.', 400);

    const task = await taskService.updateTask(req.params.id, fields);
    if (!task) return error(res, 'Task not found.', 404);

    return success(res, attachDeadlineStatus(task));
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /tasks/:id/toggle
 */
const toggleTask = async (req, res, next) => {
  try {
    const task = await taskService.toggleTask(req.params.id);
    if (!task) return error(res, 'Task not found.', 404);
    return success(res, attachDeadlineStatus(task));
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    const deleted = await taskService.deleteTask(req.params.id);
    if (!deleted) return error(res, 'Task not found.', 404);
    return success(res, { deleted: true });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createTask,
  getTaskById,
  getTasksByPillar,
  updateTask,
  toggleTask,
  deleteTask
};
