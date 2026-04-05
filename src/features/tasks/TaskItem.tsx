import { useState } from "react";
import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { Task } from "../../types/types";
import { updateTask } from "../../services/taskService";
import { getTimeRemaining } from "../../utils/timeRemaining";

interface TaskItemProps {
  task: Task;
  onDelete: (taskId: string) => void;
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

export const TaskItem = ({ task, onDelete, setTasks }: TaskItemProps) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: task.id });
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  const normalizeTask = (updated: any): Task => ({
    id: String(updated.id ?? updated.task_id ?? task.id),
    pillar_id: String(updated.pillar_id ?? task.pillar_id ?? ""),
    title: updated.title ?? task.title,
    completed: Boolean(updated.completed),
    eta: updated.eta ?? task.eta,
    dueDate: updated.deadline ?? updated.due_date ?? task.dueDate,
    subtasks: Array.isArray(updated.subtasks) ? updated.subtasks : task.subtasks
  });

  const handleToggle = async () => {
    const nextCompleted = !task.completed;
    setTasks((prev) =>
      prev.map((current) =>
        current.id === task.id ? { ...current, completed: nextCompleted } : current
      )
    );

    try {
      setLoadingId(task.id);
      const updated = await updateTask(task.id, {
        completed: nextCompleted
      });

      setTasks((prev) =>
        prev.map((current) =>
          current.id === task.id ? normalizeTask(updated) : current
        )
      );
    } catch (err) {
      console.error(err);
      setTasks((prev) =>
        prev.map((current) =>
          current.id === task.id ? { ...current, completed: task.completed } : current
        )
      );
    } finally {
      setLoadingId(null);
    }
  };

  const timeRemaining = task.dueDate ? getTimeRemaining(task.dueDate) : "";

  return (
    <div
      ref={setNodeRef}
      style={{ ...style, background: "var(--bg-secondary)", border: "1px solid var(--separator)" }}
      className="button-press flex items-center justify-between gap-4 rounded-2xl px-4 py-3 transition-transform duration-150"
    >
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={handleToggle}
          disabled={loadingId === task.id}
          className="h-4 w-4 rounded border-slate-500 bg-slate-900 disabled:opacity-50"
        />
        <div className="transition-transform duration-200">
          <p
            className={`text-sm ${
              task.completed ? "line-through" : ""
            }`}
            style={{
              color: task.completed ? "var(--text-tertiary)" : "var(--text-primary)"
            }}
          >
            {task.title}
          </p>
          {task.dueDate && (
            <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>
              Due {task.dueDate} {timeRemaining ? `• ${timeRemaining}` : ""}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="button-press rounded-full px-2 py-1 text-xs transition-all duration-200"
          style={{ color: "var(--text-tertiary)", border: "1px solid var(--separator)" }}
        >
          Drag
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="button-press text-xs transition-all duration-200"
          style={{ color: "var(--accent-red)" }}
        >
          Delete
        </button>
      </div>
    </div>
  );
};
