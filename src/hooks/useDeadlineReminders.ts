import { useEffect, useRef } from "react";
import { useTaskStore } from "@/core/store/taskStore";

/**
 * Browser notifications for tasks due within the next `windowMinutes` (client-side only).
 * Requests notification permission once; respects completed tasks.
 */
export function useDeadlineReminders(windowMinutes = 15) {
  const tasks = useTaskStore((s) => s.tasks);
  const intervalRef = useRef<number | null>(null);
  const sentIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }

    const run = () => {
      if (Notification.permission !== "granted") return;

      const now = Date.now();
      const windowMs = windowMinutes * 60 * 1000;

      for (const task of tasks) {
        if (!task.dueDate || task.completed) continue;
        const due = new Date(task.dueDate).getTime();
        if (Number.isNaN(due)) continue;
        const delta = due - now;
        if (delta > 0 && delta <= windowMs && !sentIdsRef.current.has(task.id)) {
          sentIdsRef.current.add(task.id);
          new Notification("Task due soon", {
            body: task.title,
            tag: task.id
          });
        }
      }
    };

    intervalRef.current = window.setInterval(run, 60_000);
    run();
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [tasks, windowMinutes]);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  }, []);
}
