import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useTaskStore } from "@/core/store/taskStore";

const combineDateTime = (date: Date, time?: string | null) => {
  if (!time) {
    return date.toISOString();
  }
  const [timePart, period] = time.split(" ");
  const [hoursRaw, minutesRaw] = timePart.split(":");
  let hours = Number(hoursRaw);
  const minutes = Number(minutesRaw);
  if (period === "PM" && hours < 12) {
    hours += 12;
  }
  if (period === "AM" && hours === 12) {
    hours = 0;
  }
  const newDate = new Date(date);
  newDate.setHours(hours);
  newDate.setMinutes(minutes);
  return newDate.toISOString();
};

type TaskDraft = {
  title: string;
  date: Date | null;
  time: string | null;
  dateEnabled: boolean;
  timeEnabled: boolean;
};

const CreateTaskModal = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { addTask } = useTaskStore();
  const goalIdFromQuery = searchParams.get("goalId") ?? undefined;
  const goalIdFromState = (location.state as { goalId?: string } | undefined)?.goalId;
  const goalId = goalIdFromQuery ?? goalIdFromState;
  const draftFromState = (location.state as { taskDraft?: TaskDraft } | undefined)
    ?.taskDraft;
  const [taskDraft, setTaskDraft] = useState<TaskDraft>({
    title: "",
    date: null,
    time: null,
    dateEnabled: false,
    timeEnabled: false
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (draftFromState) {
      setTaskDraft(draftFromState);
    }
  }, [draftFromState]);

  const handleSave = async () => {
    if (!taskDraft.title.trim() || submitting || !goalId) return;

    const baseDate = taskDraft.dateEnabled
      ? taskDraft.date ?? new Date()
      : taskDraft.timeEnabled
        ? new Date()
        : null;
    const deadline =
      baseDate !== null
        ? combineDateTime(baseDate, taskDraft.timeEnabled ? taskDraft.time : null)
        : null;

    try {
      setSubmitting(true);
      await addTask({
        title: taskDraft.title.trim(),
        pillar_id: goalId,
        deadline
      });
      navigate("/", { replace: true });
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const detailsHref = goalId
    ? `/task-details?goalId=${encodeURIComponent(goalId)}`
    : "/task-details";

  return (
    <>
      <div className="min-h-screen px-4 py-6">
        <div
          className="mx-auto w-full max-w-md rounded-2xl p-4"
          style={{
            background: "var(--bg-secondary)",
            border: "1px solid var(--separator)"
          }}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              New Task
            </h2>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={!taskDraft.title.trim() || submitting || !goalId}
              className="button-press text-sm transition-transform duration-150 disabled:opacity-40"
              style={{
                color: taskDraft.title.trim()
                  ? "var(--accent-primary)"
                  : "var(--text-tertiary)"
              }}
            >
              Save
            </button>
          </div>

          {!goalId && (
            <div className="mb-3 text-xs" style={{ color: "var(--text-tertiary)" }}>
              Select a goal to save this task (add ?goalId= to the URL).
            </div>
          )}

          <input
            value={taskDraft.title}
            onChange={(event) =>
              setTaskDraft((prev) => ({ ...prev, title: event.target.value }))
            }
            placeholder="Task title"
            maxLength={40}
            className="w-full border-b py-2 text-sm outline-none"
            style={{
              background: "transparent",
              color: "var(--text-primary)",
              borderColor: "var(--separator)"
            }}
          />

          <button
            type="button"
            onClick={() =>
              navigate(detailsHref, { state: { goalId, taskDraft } })
            }
            className="button-press mt-4 w-full rounded-lg border py-2 text-sm transition-transform duration-150"
            style={{ borderColor: "var(--separator)", color: "var(--text-secondary)" }}
          >
            Add Details →
          </button>

          <button
            type="button"
            onClick={() => navigate("/", { replace: true })}
            className="button-press mt-4 w-full rounded-lg py-2 text-sm transition-transform duration-150"
            style={{ color: "var(--text-secondary)" }}
          >
            Cancel
          </button>
        </div>
      </div>
    </>
  );
};

export default CreateTaskModal;
