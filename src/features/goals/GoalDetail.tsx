import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getGoals } from "../../services/taskService";
import { useTaskStore } from "@/core/store/taskStore";
import { Task } from "../../types/types";

const formatDeadline = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const sortTasksByDeadline = (items: Task[]) => {
  return [...items].sort((a, b) => {
    if (a.completed !== b.completed) {
      return Number(a.completed) - Number(b.completed);
    }
    const aTime = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
    const bTime = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
    return aTime - bTime;
  });
};

const GoalDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [goals, setGoals] = useState<Array<{ id: string; title: string }>>([]);
  const { tasks, loading, fetchTasks, toggleComplete } = useTaskStore();
  const [toastMessage, setToastMessage] = useState("");

  const goalTitle = useMemo(() => {
    return goals.find((goal) => goal.id === id)?.title ?? "Goal";
  }, [goals, id]);

  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const data = await getGoals();
        setGoals(Array.isArray(data) ? data : []);
      } catch {
        setGoals([]);
      }
    };
    void fetchGoals();
  }, []);

  useEffect(() => {
    if (!id) return;
    void fetchTasks(id);
  }, [id, fetchTasks]);

  const now = new Date();

  const sortedTasks = useMemo(() => sortTasksByDeadline(tasks), [tasks]);

  return (
    <div className="mx-auto min-h-screen max-w-md px-4 pb-24 pt-6 text-white">
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="button-press text-sm text-white/70 transition-transform duration-150"
        >
          ←
        </button>
        <h1 className="text-xl font-semibold">{goalTitle}</h1>
        <div className="w-6" aria-hidden />
      </div>

      {loading ? (
        <p className="text-sm text-white/60">Loading tasks...</p>
      ) : sortedTasks.length === 0 ? (
        <div className="mt-10 text-center text-white/50">
          ✨ Start building this goal
          <div className="mt-2 text-sm">Add your first task</div>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedTasks.map((task) => {
            const deadline = task.dueDate ? new Date(task.dueDate) : null;
            const isOverdue = Boolean(deadline && deadline < now && !task.completed);
            return (
              <div
                key={task.id}
                onClick={() => navigate(`/task/${task.id}`)}
                className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 ${
                  task.completed
                    ? "border-white/5 bg-[#1c1c1e]"
                    : isOverdue
                      ? "border-red-500/20 bg-red-500/10"
                      : "border-white/5 bg-[#1c1c1e]"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      const wasCompleted = task.completed;
                      void toggleComplete(task.id);
                      if (!wasCompleted) {
                        setToastMessage("🔥 Streak continues");
                        window.setTimeout(() => setToastMessage(""), 1400);
                      }
                    }}
                    className={`h-4 w-4 shrink-0 rounded-full border transition-all duration-200 active:scale-90 ${
                      task.completed
                        ? "border-green-500 bg-green-500"
                        : "border-white/40"
                    }`}
                  />
                  <span
                    className={`truncate text-sm ${
                      task.completed ? "text-white/40 line-through" : "text-white"
                    }`}
                  >
                    {task.title}
                  </span>
                </div>
                <span className="ml-2 shrink-0 text-xs text-white/40">
                  {formatDeadline(task.dueDate)}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-white/10 px-4 py-2 text-xs text-white/90 backdrop-blur">
          {toastMessage}
        </div>
      )}

      <button
        type="button"
        onClick={() =>
          navigate(`/create-task?goalId=${encodeURIComponent(id ?? "")}`)
        }
        className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-orange-500 text-2xl text-white shadow-lg"
      >
        +
      </button>
    </div>
  );
};

export default GoalDetail;
