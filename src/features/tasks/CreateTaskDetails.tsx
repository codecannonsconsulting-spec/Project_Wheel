import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import CalendarPicker from "./components/CalendarPicker";
import TimePicker from "./components/TimePicker";
import { useTaskStore } from "@/core/store/taskStore";

type TaskDraft = {
  title: string;
  date: Date | null;
  time: string | null;
  dateEnabled: boolean;
  timeEnabled: boolean;
};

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

const CreateTaskDetails = () => {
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

  const backHref = goalId
    ? `/create-task?goalId=${encodeURIComponent(goalId)}`
    : "/create-task";

  return (
    <div className="min-h-screen px-4 py-6 text-white">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() =>
              navigate(backHref, { state: { goalId, taskDraft } })
            }
            className="button-press text-sm text-white/70 transition-transform duration-150"
          >
            ← Back
          </button>
          <h2 className="text-sm font-semibold">Details</h2>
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

        <div className="overflow-hidden rounded-xl" style={{ background: "var(--bg-tertiary)" }}>
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div>
              <p className="text-sm" style={{ color: "var(--text-primary)" }}>
                Date
              </p>
              {taskDraft.dateEnabled && (
                <p className="text-xs" style={{ color: "var(--accent-primary)" }}>
                  {taskDraft.date ? taskDraft.date.toDateString() : "Select date"}
                </p>
              )}
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={taskDraft.dateEnabled}
                onChange={() =>
                  setTaskDraft((prev) => ({
                    ...prev,
                    dateEnabled: !prev.dateEnabled
                  }))
                }
              />
              <span className="slider" />
            </label>
          </div>

          {taskDraft.dateEnabled && (
            <div className="p-3">
              <CalendarPicker
                value={taskDraft.date}
                onChange={(newDate) => {
                  setTaskDraft((prev) => ({
                    ...prev,
                    date: newDate,
                    time: prev.time ?? "12:00 PM"
                  }));
                }}
              />
            </div>
          )}

          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm" style={{ color: "var(--text-primary)" }}>
                Time
              </p>
              {taskDraft.timeEnabled && (
                <p className="text-xs" style={{ color: "var(--accent-primary)" }}>
                  {taskDraft.time || "Set time"}
                </p>
              )}
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={taskDraft.timeEnabled}
                onChange={() =>
                  setTaskDraft((prev) => ({
                    ...prev,
                    timeEnabled: !prev.timeEnabled
                  }))
                }
              />
              <span className="slider" />
            </label>
          </div>

          {taskDraft.timeEnabled && (
            <div className="p-3 pt-0">
              <TimePicker
                value={taskDraft.time ?? undefined}
                onChange={(newTime) => {
                  setTaskDraft((prev) => ({
                    ...prev,
                    time: newTime,
                    date: prev.date ?? new Date()
                  }));
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateTaskDetails;
