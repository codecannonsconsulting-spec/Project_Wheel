import { useState } from "react";
import { useParams } from "react-router-dom";
import { createTask } from "../../services/taskService";
import { Task } from "../../types/types";
import CalendarPicker from "./components/CalendarPicker";
import TimePicker from "./components/TimePicker";

type AddTaskSheetProps = {
  onClose: () => void;
  onSuccess: (task: Task) => void;
};

const normalizeTask = (task: any, pillarFallback: string): Task => ({
  id: String(task.id ?? task.task_id ?? ""),
  pillar_id: String(task.pillar_id ?? pillarFallback ?? ""),
  title: task.title ?? "",
  completed: Boolean(task.completed),
  eta: task.eta ?? undefined,
  dueDate: task.deadline ?? task.due_date ?? task.dueDate ?? undefined,
  subtasks: Array.isArray(task.subtasks) ? task.subtasks : []
});

export const AddTaskSheet = ({ onClose, onSuccess }: AddTaskSheetProps) => {
  const { id } = useParams();
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [dateEnabled, setDateEnabled] = useState(false);
  const [timeEnabled, setTimeEnabled] = useState(false);
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const isReady = title.trim().length > 0;

  const combineDateTime = (date: Date, time: string) => {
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

  const handleAdd = async () => {
    if (!isReady || !id || submitting) {
      return;
    }

    const finalDate = date || new Date();
    const finalTime = time || "12:00 PM";
    const deadline = combineDateTime(finalDate, finalTime);

    try {
      setSubmitting(true);
      const task = await createTask({
        title: title.trim(),
        details: details.trim() || undefined,
        pillar_id: id,
        deadline
      });
      onSuccess(normalizeTask(task, id));
      setTimeout(() => {
        onClose();
      }, 100);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
      />
      <div
        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl p-5 pb-8 animate-slide-up"
        style={{
          background: "var(--card-bg)",
          backdropFilter: "blur(20px)",
          border: "1px solid var(--separator)"
        }}
      >
        <div className="mb-2 flex justify-center">
          <div className="h-1 w-10 rounded-full bg-gray-500" />
        </div>
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="button-press transition-transform duration-150"
            style={{ color: "var(--accent-primary)" }}
          >
            Cancel
          </button>
          <h2 className="text-sm font-semibold text-white">New Task</h2>
          <button
            type="button"
            onClick={handleAdd}
            disabled={!isReady || submitting}
            className="button-press transition-transform duration-150 disabled:opacity-40"
            style={{
              color: isReady ? "var(--accent-primary)" : "var(--text-tertiary)"
            }}
          >
            Add
          </button>
        </div>

        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Title"
          maxLength={40}
          className="w-full border-b py-3 text-lg font-semibold outline-none"
          style={{
            background: "transparent",
            color: "var(--text-primary)",
            borderColor: "var(--separator)"
          }}
        />

        <textarea
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          placeholder="Task details"
          className="mt-3 w-full border-b py-2 outline-none"
          style={{
            background: "transparent",
            color: "var(--text-primary)",
            borderColor: "var(--separator)"
          }}
        />

        <div className="mt-4 overflow-hidden rounded-xl" style={{ background: "var(--bg-tertiary)" }}>
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md" style={{ background: "var(--accent-red)" }}>
                📅
              </div>
              <div>
                <p className="text-white">Date</p>
                {dateEnabled && (
                  <p className="text-sm" style={{ color: "var(--accent-primary)" }}>
                    {date ? date.toDateString() : "Select date"}
                  </p>
                )}
              </div>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={dateEnabled}
                onChange={() => setDateEnabled((prev) => !prev)}
              />
              <span className="slider" />
            </label>
          </div>

          {dateEnabled && (
            <div className="p-4">
              <CalendarPicker
                value={date}
                onChange={(newDate) => {
                  setDate(newDate);
                  if (!time) {
                    setTime("12:00 PM");
                  }
                }}
              />
            </div>
          )}

          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md" style={{ background: "var(--accent-primary)" }}>
                ⏰
              </div>
              <div>
                <p className="text-white">Time</p>
                {timeEnabled && (
                  <p className="text-sm" style={{ color: "var(--accent-primary)" }}>
                    {time || "Set time"}
                  </p>
                )}
              </div>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={timeEnabled}
                onChange={() => setTimeEnabled((prev) => !prev)}
              />
              <span className="slider" />
            </label>
          </div>

          {timeEnabled && (
            <div className="p-4 pt-0">
              <TimePicker
                value={time ?? undefined}
                onChange={(newTime) => {
                  setTime(newTime);
                  if (!date) {
                    setDate(new Date());
                  }
                }}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
};
