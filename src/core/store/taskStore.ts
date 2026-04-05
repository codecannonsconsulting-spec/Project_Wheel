import { create } from "zustand";
import { getTasksByPillar, toggleTask } from "../services/taskService";
import { LocalDB, TaskRow } from "../localdb/db";
import { Task } from "../../types/types";

/** Single source of truth for goal/pillar keys — must match SQLite, API, and navigation. */
export const normalizePillarId = (value: string | undefined | null) =>
  String(value ?? "").trim();

export const normalizeTaskFromApi = (raw: Record<string, unknown>): Task => ({
  id: String(raw.id ?? raw.task_id ?? ""),
  pillar_id: normalizePillarId(String(raw.pillar_id ?? "")),
  title: String(raw.title ?? ""),
  completed: Boolean(raw.completed),
  eta: raw.eta !== undefined ? Number(raw.eta) : undefined,
  dueDate:
    (raw.deadline as string | undefined) ??
    (raw.due_date as string | undefined) ??
    (raw.dueDate as string | undefined),
  isDaily:
    raw.is_daily !== undefined
      ? Boolean(raw.is_daily)
      : raw.isDaily !== undefined
        ? Boolean(raw.isDaily)
        : undefined,
  subtasks: Array.isArray(raw.subtasks) ? raw.subtasks : []
});

export const apiToTaskRow = (
  api: Record<string, unknown>,
  pillarFallback: string,
  synced: boolean
): TaskRow => ({
  id: String(api.id),
  pillar_id: normalizePillarId(String(api.pillar_id ?? pillarFallback)),
  title: String(api.title ?? ""),
  details: api.details !== undefined ? String(api.details) : undefined,
  deadline: api.deadline !== undefined && api.deadline !== null ? String(api.deadline) : undefined,
  completed: api.completed ? 1 : 0,
  synced: synced ? 1 : 0,
  isLocal: 0,
  deleted: 0,
  updated_at: new Date().toISOString(),
  is_daily:
    api.is_daily !== undefined
      ? (api.is_daily ? 1 : 0)
      : api.isDaily !== undefined
        ? (Boolean(api.isDaily) ? 1 : 0)
        : 0
});

type AddTaskInput = {
  pillar_id: string;
  title: string;
  details?: string;
  deadline?: string | null;
  isDaily?: boolean;
};

type TaskState = {
  tasks: Task[];
  loading: boolean;
  fetchTasks: (pillarId: string) => Promise<void>;
  addTask: (input: AddTaskInput) => Promise<void>;
  cleanupTasks: () => Promise<void>;
  toggleComplete: (taskId: string) => Promise<void>;
  upsertTaskInStore: (task: Task) => void;
  updateTaskInStore: (taskOrId: Task | string, updates?: Partial<Task>) => void;
  deleteTaskFromStore: (taskId: string) => Promise<void>;
  setTasks: (tasks: Task[]) => void;
};

const rowToTask = (r: TaskRow): Task =>
  normalizeTaskFromApi({
    ...r,
    pillar_id: normalizePillarId(String(r.pillar_id ?? "")),
    deadline: r.deadline,
    is_daily: r.is_daily
  } as Record<string, unknown>);

/**
 * Merge API tasks with SQLite-backed tasks for this pillar.
 * Local rows are applied after API so local / pending rows win for the same id (offline-first).
 */
const mergeTasksForPillar = (pillarId: string, serverList: Task[]): Task[] => {
  const pid = normalizePillarId(pillarId);
  const localRows = LocalDB.getTasksByGoal(pid);
  const localTasks = localRows.map((r) => rowToTask(r));
  const apiTasks = serverList;
  const byId = new Map<string, Task>();
  for (const t of apiTasks) {
    byId.set(t.id, t);
  }
  for (const t of localTasks) {
    byId.set(t.id, t);
  }
  return Array.from(byId.values());
};

/** Keep tasks for other pillars; merge this pillar with fromLocalMerged + any in-memory rows not yet in fromLocalMerged. */
const mergePillarIntoState = (
  stateTasks: Task[],
  pillarId: string,
  fromLocalMerged: Task[]
): Task[] => {
  const pid = normalizePillarId(pillarId);
  const others = stateTasks.filter(
    (t) => normalizePillarId(t.pillar_id) !== pid
  );
  const currentPillar = stateTasks.filter(
    (t) => normalizePillarId(t.pillar_id) === pid
  );
  const byId = new Map<string, Task>();
  for (const t of fromLocalMerged) {
    byId.set(t.id, t);
  }
  for (const t of currentPillar) {
    if (!byId.has(t.id)) {
      byId.set(t.id, t);
    }
  }
  return [...others, ...Array.from(byId.values())];
};

export const useTaskStore = create<TaskState>((set, get) => {
  console.log("STORE INIT");

  return {
  tasks: [],
  loading: false,

  fetchTasks: async (pillarId: string) => {
    const pid = normalizePillarId(pillarId);
    const fromLocal = mergeTasksForPillar(pid, []);
    set((state) => ({
      tasks: mergePillarIntoState(state.tasks, pid, fromLocal)
    }));

    set({ loading: true });
    try {
      const data = await getTasksByPillar(pid);
      const list = Array.isArray(data) ? data : [];
      for (const row of list) {
        const r = row as Record<string, unknown>;
        LocalDB.upsertTask(apiToTaskRow(r, pid, true));
      }
      const normalized = list.map((raw) =>
        normalizeTaskFromApi({
          ...(raw as Record<string, unknown>),
          pillar_id: String(
            (raw as Record<string, unknown>).pillar_id ?? pid
          )
        } as Record<string, unknown>)
      );
      const merged = mergeTasksForPillar(pid, normalized);
      set((state) => ({
        tasks: mergePillarIntoState(state.tasks, pid, merged)
      }));
    } catch {
      const merged = mergeTasksForPillar(pid, []);
      set((state) => ({
        tasks: mergePillarIntoState(state.tasks, pid, merged)
      }));
    } finally {
      set({ loading: false });
    }
  },

  addTask: async (input: AddTaskInput) => {
    const normalizedPillarId = normalizePillarId(input.pillar_id);
    const title = input.title.trim();
    const deadline = input.deadline ?? undefined;

    const id = `local-${crypto.randomUUID()}`;
    const taskRow: TaskRow = {
      id,
      pillar_id: normalizedPillarId,
      title,
      details: input.details?.trim(),
      deadline,
      completed: 0,
      synced: 0,
      isLocal: 1,
      deleted: 0,
      updated_at: new Date().toISOString(),
      is_daily: input.isDaily ? 1 : 0
    };

    await LocalDB.upsertTask(taskRow);
    const newTask = rowToTask(taskRow);
    set((state) => {
      const updatedTasks = [...state.tasks, newTask];
      return { tasks: updatedTasks };
    });
    console.log("NEW TASK:", newTask);
    console.log("ALL TASKS AFTER ADD:", get().tasks);
    console.log("UPDATED TASKS LENGTH:", get().tasks.length);
  },

  cleanupTasks: async () => {
    const now = new Date();
    const prev = get().tasks;
    const nextTasks: Task[] = [];

    for (const task of prev) {
      if (!task.dueDate) {
        nextTasks.push(task);
        continue;
      }
      const due = new Date(task.dueDate);
      if (due >= now) {
        nextTasks.push(task);
        continue;
      }
      if (task.isDaily) {
        nextTasks.push({ ...task, completed: false });
        const row = LocalDB.getTaskById(task.id);
        if (row) {
          await LocalDB.patchTask(task.id, { completed: 0, synced: 0 });
        }
      } else {
        await LocalDB.softDeleteTask(task.id);
      }
    }

    set({ tasks: nextTasks });
  },

  toggleComplete: async (taskId: string) => {
    const current = get().tasks.find((t) => t.id === taskId);
    if (!current) return;

    const nextCompleted = !current.completed;
    const row = LocalDB.getTaskById(taskId);
    if (row) {
      LocalDB.patchTask(taskId, {
        completed: nextCompleted ? 1 : 0,
        synced: 0
      });
    }

    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId ? { ...task, completed: nextCompleted } : task
      )
    }));

    if (row?.isLocal === 1) {
      return;
    }

    try {
      const updated = (await toggleTask(taskId)) as Record<string, unknown>;
      const normalized = normalizeTaskFromApi(updated);
      const pid = String(updated.pillar_id ?? row?.pillar_id ?? "");
      if (pid) LocalDB.upsertTask(apiToTaskRow(updated, pid, true));
      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === taskId
            ? { ...normalized, isDaily: normalized.isDaily ?? task.isDaily }
            : task
        )
      }));
    } catch {
      /* Offline-first: keep Zustand + LocalDB state; synced stays 0 for background sync */
    }
  },

  upsertTaskInStore: (task: Task) => {
    set((state) => {
      const idx = state.tasks.findIndex((t) => t.id === task.id);
      if (idx >= 0) {
        const copy = [...state.tasks];
        copy[idx] = { ...copy[idx], ...task };
        return { tasks: copy };
      }
      return { tasks: [task, ...state.tasks] };
    });
  },

  updateTaskInStore: (taskOrId: Task | string, updates?: Partial<Task>) => {
    if (typeof taskOrId === "string") {
      const taskId = taskOrId;
      const partial = updates ?? {};
      const row = LocalDB.getTaskById(taskId);
      if (row) {
        const patch: Partial<TaskRow> = { synced: 0 };
        if (partial.title !== undefined) patch.title = partial.title;
        if (partial.completed !== undefined) patch.completed = partial.completed ? 1 : 0;
        if ("dueDate" in partial) {
          patch.deadline =
            partial.dueDate === null || partial.dueDate === undefined
              ? undefined
              : partial.dueDate;
        }
        LocalDB.patchTask(taskId, patch);
      }
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === taskId ? { ...t, ...partial } : t
        )
      }));
      return;
    }
    get().upsertTaskInStore(taskOrId);
  },

  deleteTaskFromStore: async (taskId: string) => {
    await LocalDB.softDeleteTask(taskId);
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== taskId)
    }));
  },

  setTasks: (tasks: Task[]) => set({ tasks })
  };
});
