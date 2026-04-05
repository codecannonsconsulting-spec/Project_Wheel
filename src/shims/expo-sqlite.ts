/**
 * Web (Vite) shim: same surface as expo-sqlite used by src/core/localdb/db.ts.
 * Expo / native resolves the real package from node_modules.
 */
type GoalRow = {
  id: string;
  title: string;
  color?: string;
  created_at: string;
};

type TaskRow = {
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
};

const goals = new Map<string, GoalRow>();
const tasks = new Map<string, TaskRow>();

type SQLiteDatabase = {
  execSync: (sql: string) => void;
  runSync: (sql: string, params: unknown[]) => void;
  getAllSync: <T>(sql: string, ...rest: unknown[]) => T[];
  getFirstSync: <T>(sql: string, ...rest: unknown[]) => T | null;
};

const firstBind = (rest: unknown[]): unknown => {
  if (rest.length === 0) return undefined;
  const x = rest[0];
  return Array.isArray(x) ? x[0] : x;
};

export function openDatabaseSync(_name: string): SQLiteDatabase {
  return {
    execSync() {
      /* no-op: schema created in initDB on real SQLite */
    },

    runSync(sql: string, params: unknown[]) {
      if (sql.includes("INSERT OR REPLACE INTO goals")) {
        const [id, title, color, created_at] = params as [string, string, string | null, string];
        goals.set(id, {
          id,
          title,
          color: color ?? undefined,
          created_at
        });
        return;
      }
      if (sql.includes("INSERT OR REPLACE INTO tasks")) {
        const [
          id,
          pillar_id,
          title,
          details,
          deadline,
          completed,
          synced,
          isLocal,
          deleted,
          updated_at
        ] = params as [
          string,
          string,
          string,
          string | null,
          string | null,
          number,
          number,
          number,
          number,
          string
        ];
        tasks.set(id, {
          id,
          pillar_id,
          title,
          details: details ?? undefined,
          deadline: deadline ?? undefined,
          completed,
          synced,
          isLocal,
          deleted,
          updated_at
        });
        return;
      }
      if (sql.includes("DELETE FROM tasks")) {
        tasks.delete(params[0] as string);
      }
    },

    getAllSync<T>(sql: string, ...rest: unknown[]): T[] {
      if (sql.includes("FROM goals") && !sql.includes("WHERE")) {
        return Array.from(goals.values()) as T[];
      }
      if (sql.includes("FROM tasks") && sql.includes("synced = 0")) {
        return Array.from(tasks.values()).filter((t) => t.synced === 0) as T[];
      }
      if (sql.includes("pillar_id = ?")) {
        const pillar_id = firstBind(rest) as string;
        return Array.from(tasks.values()).filter(
          (t) =>
            t.pillar_id === pillar_id &&
            (t.deleted === undefined || t.deleted === 0)
        ) as T[];
      }
      return [];
    },

    getFirstSync<T>(sql: string, ...rest: unknown[]): T | null {
      if (sql.includes("tasks WHERE id = ?")) {
        const id = firstBind(rest) as string;
        const row = tasks.get(id);
        return (row as T) ?? null;
      }
      return null;
    }
  };
}
