import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { initDB } from "../core/localdb/db";
import Dashboard from "../features/dashboard/Dashboard";
import GoalDetail from "../features/goals/GoalDetail";
import TaskDetail from "../features/tasks/TaskDetail";
import CreateTaskModal from "../features/tasks/CreateTaskModal";
import CreateTaskDetails from "../features/tasks/CreateTaskDetails";
import { useDeadlineReminders } from "../hooks/useDeadlineReminders";
import { syncTasks } from "../core/sync/syncService";

const DeadlineReminderBridge = () => {
  useDeadlineReminders(15);
  return null;
};

const SyncBridge = () => {
  useEffect(() => {
    void syncTasks();
    const id = window.setInterval(() => {
      void syncTasks();
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return null;
};

export const App = () => {
  useEffect(() => {
    initDB();
  }, []);

  return (
    <>
      <SyncBridge />
      <DeadlineReminderBridge />
      <Routes>
        <Route
          path="/"
          element={
            <div
              className="min-h-screen"
              style={{ background: "var(--bg-primary)", color: "var(--text-primary)" }}
            >
              <Dashboard />
            </div>
          }
        />
        <Route path="/goal/:id" element={<GoalDetail />} />
        <Route path="/task/:id" element={<TaskDetail />} />
        <Route path="/create-task" element={<CreateTaskModal />} />
        <Route path="/task-details" element={<CreateTaskDetails />} />
      </Routes>
    </>
  );
};
