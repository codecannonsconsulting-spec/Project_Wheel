import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../shared/components/Header";
import GoalCard from "./GoalCard";
import { getDashboard } from "../../services/taskService";
import { LocalDB, type GoalRow } from "../../core/localdb/db";

export type DashboardRow = {
  goal_id: string;
  goal_title: string;
  goal_color: string;
  total_tasks: number;
  completed_tasks: number;
  progress: number;
  nearest_deadline: string | null;
  deadline_status: string;
};

const cachedRowsFromGoals = (goals: GoalRow[]): DashboardRow[] =>
  goals.map((g) => ({
    goal_id: g.id,
    goal_title: g.title,
    goal_color: g.color ?? "#888",
    total_tasks: 0,
    completed_tasks: 0,
    progress: 0,
    nearest_deadline: null,
    deadline_status: "missing_deadline"
  }));

const Dashboard = () => {
  const [rows, setRows] = useState<DashboardRow[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      const cached = await LocalDB.getGoals();
      if (cached.length > 0) {
        setRows(cachedRowsFromGoals(cached));
      }

      try {
        const data = await getDashboard();
        const list = Array.isArray(data) ? data : [];
        for (const row of list) {
          await LocalDB.upsertGoal({
            id: row.goal_id,
            title: row.goal_title,
            color: row.goal_color,
            created_at: new Date().toISOString()
          });
        }
        setRows(list as DashboardRow[]);
      } catch {
        const offline = await LocalDB.getGoals();
        setRows((prev) => {
          if (prev.length > 0) return prev;
          return cachedRowsFromGoals(offline);
        });
      }
    };

    void load();
  }, []);

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col gap-5 px-4 py-6 text-white">
      <Header />

      <div className="flex flex-col gap-4">
        {rows.map((row) => (
          <GoalCard
            key={row.goal_id}
            goalId={row.goal_id}
            title={row.goal_title}
            progress={row.progress}
            nearestDeadline={row.nearest_deadline}
            deadlineStatus={row.deadline_status}
            onAddTask={(id) => navigate(`/create-task?goalId=${encodeURIComponent(id)}`)}
          />
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
