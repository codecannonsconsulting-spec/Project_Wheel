import { useNavigate } from "react-router-dom";

type GoalCardProps = {
  goalId: string;
  title: string;
  progress: number;
  nearestDeadline: string | null;
  deadlineStatus: string;
  onAddTask: (goalId: string) => void;
};

const formatName = (name: string) =>
  name ? name.charAt(0).toUpperCase() + name.slice(1) : name;

const statusLabel = (status: string, nearest: string | null) => {
  if (nearest) {
    const d = new Date(nearest);
    if (!Number.isNaN(d.getTime())) {
      return `Next: ${d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}`;
    }
  }
  switch (status) {
    case "deadline_missed":
      return "Overdue tasks";
    case "deadline_soon":
      return "Deadline soon";
    case "missing_deadline":
      return "No upcoming deadline";
    default:
      return "";
  }
};

const GoalCard = ({
  goalId,
  title,
  progress,
  nearestDeadline,
  deadlineStatus,
  onAddTask
}: GoalCardProps) => {
  const navigate = useNavigate();
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);
  const subtitle = statusLabel(deadlineStatus, nearestDeadline);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/goal/${goalId}`)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          navigate(`/goal/${goalId}`);
        }
      }}
      className="button-press cursor-pointer rounded-3xl border border-white/5 bg-gradient-to-br from-[#1c1c1e] to-[#111113] p-4 shadow-[0_8px_30px_rgba(0,0,0,0.6)] transition-transform duration-150"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">{formatName(title)}</h2>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            navigate(`/goal/${goalId}`);
          }}
          className="button-press text-white/40 transition-transform duration-150"
        >
          →
        </button>
      </div>

      <div className="mb-3 flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-white/10 text-sm text-white/60">
          {pct}%
        </div>
        <div className="text-sm text-white/60">Progress</div>
      </div>

      {subtitle && (
        <div className="mb-4 text-sm text-white/50">
          {subtitle}
        </div>
      )}

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onAddTask(goalId);
        }}
        className="button-press w-full rounded-xl bg-orange-500 py-2.5 font-medium text-white shadow-lg shadow-orange-500/20 transition"
      >
        Add Task
      </button>
    </div>
  );
};

export default GoalCard;
