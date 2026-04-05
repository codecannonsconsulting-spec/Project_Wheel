import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("project-wheel.db");

export type GoalRow = {
  id: string;
  title: string;
  color?: string;
  created_at: string;
};

export type TaskRow = {
  id: string;
  pillar_id: string;
  title: string;
  details?: string;
  deadline?: string;
  completed: number;
  synced: number;
  isLocal: number;
  deleted?: number;
  updated_at: string;
  is_daily?: number;
};

export const initDB = () => {
  db.execSync(`
CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY,
  title TEXT,
  color TEXT,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  pillar_id TEXT,
  title TEXT,
  details TEXT,
  deadline TEXT,
  completed INTEGER,
  synced INTEGER,
  isLocal INTEGER,
  deleted INTEGER,
  updated_at TEXT,
  is_daily INTEGER DEFAULT 0
);
`);
  try {
    db.execSync("ALTER TABLE tasks ADD COLUMN is_daily INTEGER DEFAULT 0");
  } catch {
    /* column already present */
  }
};

const normalizePatch = (updates: Partial<TaskRow>): Partial<TaskRow> => {
  const out: Partial<TaskRow> = { ...updates };
  const keys = ["completed", "synced", "isLocal", "deleted"] as const;
  for (const key of keys) {
    const v = (updates as Record<string, unknown>)[key];
    if (v !== undefined && typeof v === "boolean") {
      (out as Record<string, number>)[key] = v ? 1 : 0;
    }
  }
  return out;
};

export const LocalDB = {
  getGoals(): GoalRow[] {
    return db.getAllSync<GoalRow>("SELECT * FROM goals");
  },

  getTasksByGoal(pillar_id: string): TaskRow[] {
    return db.getAllSync<TaskRow>(
      "SELECT * FROM tasks WHERE pillar_id = ? AND (deleted IS NULL OR deleted = 0)",
      [pillar_id]
    );
  },

  getTaskById(id: string): TaskRow | undefined {
    const row = db.getFirstSync<TaskRow>("SELECT * FROM tasks WHERE id = ?", [id]);
    return row ?? undefined;
  },

  upsertGoal(goal: GoalRow) {
    db.runSync(
      `INSERT OR REPLACE INTO goals (id, title, color, created_at)
       VALUES (?, ?, ?, ?)`,
      [goal.id, goal.title, goal.color ?? null, goal.created_at]
    );
  },

  upsertTask(task: TaskRow) {
    db.runSync(
      `INSERT OR REPLACE INTO tasks
       (id, pillar_id, title, details, deadline, completed, synced, isLocal, deleted, updated_at, is_daily)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        task.id,
        task.pillar_id,
        task.title,
        task.details ?? null,
        task.deadline ?? null,
        task.completed,
        task.synced,
        task.isLocal,
        task.deleted ?? 0,
        task.updated_at,
        task.is_daily ?? 0
      ]
    );
  },

  patchTask(id: string, updates: Partial<TaskRow>): Promise<void> {
    const existing = LocalDB.getTaskById(id);
    if (!existing) return Promise.resolve();
    const merged = normalizePatch(updates);
    const updated: TaskRow = {
      ...existing,
      ...merged,
      updated_at: new Date().toISOString()
    };
    LocalDB.upsertTask(updated);
    return Promise.resolve();
  },

  softDeleteTask(id: string): Promise<void> {
    return LocalDB.patchTask(id, { deleted: 1, synced: 0 });
  },

  hardDeleteTask(id: string) {
    db.runSync("DELETE FROM tasks WHERE id = ?", [id]);
  },

  getUnsyncedTasks(): TaskRow[] {
    return db.getAllSync<TaskRow>("SELECT * FROM tasks WHERE synced = 0");
  },

  markSynced(oldId: string, newId?: string) {
    const task = LocalDB.getTaskById(oldId);
    if (!task) return;

    if (newId && newId !== oldId) {
      LocalDB.hardDeleteTask(oldId);
      const reassigned: TaskRow = {
        ...task,
        id: newId,
        isLocal: 0,
        synced: 1,
        updated_at: new Date().toISOString()
      };
      LocalDB.upsertTask(reassigned);
      return;
    }

    const updated: TaskRow = {
      ...task,
      synced: 1,
      updated_at: new Date().toISOString()
    };
    LocalDB.upsertTask(updated);
  }
};
