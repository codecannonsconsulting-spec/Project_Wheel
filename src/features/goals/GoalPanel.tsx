import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { TaskList } from "../tasks/TaskList";
import { getGoals, getTasksByPillar } from "../../services/taskService";
import { Task } from "../../types/types";
import { getDeadlineStatus } from "../../utils/deadlineStatus";
import ActivityRing from "../activity/ActivityRing";

type GoalPanelProps = {
  goalId: string;
};

export const GoalPanel = ({ goalId }: GoalPanelProps) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [pillars, setPillars] = useState<Array<{ id: string; title: string }>>(
    []
  );

  const normalizeTask = (task: any): Task => ({
    id: String(task.id ?? task.task_id ?? ""),
    pillar_id: String(task.pillar_id ?? goalId ?? ""),
    title: task.title ?? "",
    completed: Boolean(task.completed),
    eta: task.eta ?? undefined,
    dueDate: task.deadline ?? task.due_date ?? task.dueDate ?? undefined,
    subtasks: Array.isArray(task.subtasks) ? task.subtasks : []
  });

  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const data = await getGoals();
        setPillars(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchGoals();
  }, []);

  const selectedPillar = useMemo(() => {
    return pillars.find((pillar) => pillar.id === goalId) ?? null;
  }, [pillars, goalId]);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      if (!goalId) {
        setTasks([]);
        return;
      }
      const data = await getTasksByPillar(goalId);
      const normalized = Array.isArray(data) ? data.map(normalizeTask) : [];
      setTasks(normalized);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [goalId]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    const handleFocus = () => {
      fetchTasks();
    };

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [fetchTasks]);

  const completed = tasks.filter((task) => task.completed).length;
  const total = tasks.length;
  const progress = total === 0 ? 0 : completed / total;

  const sortTasks = (items: Task[]) => {
    const priority: Record<string, number> = {
      deadline_missed: 0,
      deadline_soon: 1,
      missing_deadline: 2,
      normal: 3
    };

    return [...items].sort((a, b) => {
      if (a.completed && !b.completed) {
        return 1;
      }
      if (!a.completed && b.completed) {
        return -1;
      }

      const aStatus = getDeadlineStatus(a);
      const bStatus = getDeadlineStatus(b);

      return (priority[aStatus] ?? 4) - (priority[bStatus] ?? 4);
    });
  };

  const sortedTasks = useMemo(() => sortTasks(tasks), [tasks]);

  const getPillarStatus = () => {
    if (tasks.length === 0) {
      return null;
    }

    if (tasks.some((task) => getDeadlineStatus(task) === "deadline_missed")) {
      return "Deadline missed";
    }

    if (tasks.some((task) => getDeadlineStatus(task) === "deadline_soon")) {
      return "Deadline soon";
    }

    if (tasks.some((task) => !task.dueDate)) {
      return "Missing deadline";
    }

    return null;
  };

  const statusMessage = getPillarStatus();

  const nextGoal = () => {
    return;
  };

  const prevGoal = () => {
    return;
  };

  if (!goalId) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-slate-400">Select a goal</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
          Active Goal
        </p>
        <h2 className="text-2xl font-semibold text-white">
          {selectedPillar?.title ?? goalId}
        </h2>
        <p className="text-sm text-slate-400">
          Progress: {Math.round(progress * 100)}%
        </p>
        {statusMessage && (
          <motion.p
            className="text-sm text-rose-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {statusMessage}
          </motion.p>
        )}
      </div>
      <ActivityRing progress={progress} />
      {loading ? (
        <p className="text-sm text-slate-400">Loading...</p>
      ) : (
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={(_, info) => {
            if (info.offset.x < -50) {
              nextGoal();
            }
            if (info.offset.x > 50) {
              prevGoal();
            }
          }}
        >
          <TaskList
            goal={selectedPillar?.title ?? goalId}
            tasks={sortedTasks}
            setTasks={setTasks}
            pillarId={goalId}
          />
        </motion.div>
      )}
    </div>
  );
};
