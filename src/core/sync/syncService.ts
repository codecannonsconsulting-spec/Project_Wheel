import { LocalDB } from "../localdb/db";
import { createTask, deleteTask, updateTask } from "../services/taskService";
import { normalizeTaskFromApi, useTaskStore } from "@/core/store/taskStore";

let isSyncing = false;

const isOnline = () => {
  if (typeof navigator === "undefined") return true;
  if (typeof navigator.onLine === "boolean") return navigator.onLine;
  return true;
};

export const syncTasks = async () => {
  if (isSyncing) return;
  if (!isOnline()) return;

  isSyncing = true;

  try {
    const unsynced = LocalDB.getUnsyncedTasks();

    for (const task of unsynced) {
      try {
        if (task.deleted) {
          if (!task.isLocal) {
            await deleteTask(task.id);
          }
          await LocalDB.hardDeleteTask(task.id);
          continue;
        }

        if (task.isLocal) {
          const serverTask = (await createTask({
            title: task.title,
            pillar_id: task.pillar_id,
            details: task.details,
            deadline: task.deadline ?? null
          })) as Record<string, unknown>;

          const serverId = String(serverTask.id);
          await LocalDB.markSynced(task.id, serverId);
          if (task.completed) {
            await updateTask(serverId, { completed: true });
            await LocalDB.patchTask(serverId, { completed: 1, synced: 1 });
          }

          const row = await LocalDB.getTaskById(serverId);
          if (row) {
            const ui = normalizeTaskFromApi({
              ...row,
              deadline: row.deadline
            } as Record<string, unknown>);
            const state = useTaskStore.getState();
            state.setTasks(
              state.tasks.map((t) => (t.id === task.id ? ui : t))
            );
          }
        } else {
          const updated = (await updateTask(task.id, {
            title: task.title,
            details: task.details,
            deadline: task.deadline ?? null,
            completed: Boolean(task.completed)
          })) as Record<string, unknown>;

          await LocalDB.markSynced(task.id);

          const state = useTaskStore.getState();
          state.setTasks(
            state.tasks.map((t) =>
              t.id === task.id ? normalizeTaskFromApi(updated) : t
            )
          );
        }
      } catch (e) {
        console.error("Sync failed for task", task.id);
      }
    }
  } finally {
    isSyncing = false;
  }
};
