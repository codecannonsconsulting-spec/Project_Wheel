import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTaskById, updateTask } from "../../services/taskService";
import CalendarPicker from "./components/CalendarPicker";
import TimePicker from "./components/TimePicker";
import {
  apiToTaskRow,
  normalizeTaskFromApi,
  useTaskStore
} from "@/core/store/taskStore";
import { LocalDB } from "../../core/localdb/db";

const toTimeString = (date: Date) => {
  const hours24 = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const ampm = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${String(hours12).padStart(2, "0")}:${minutes} ${ampm}`;
};

const normalizeDeadline = (value?: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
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

const TaskDetail = () => {
  const params = useParams();
  const id = params.id;
  const navigate = useNavigate();
  const { deleteTaskFromStore } = useTaskStore();
  const task = useTaskStore((state) => state.tasks.find((t) => t.id === id));
  const [loadingRemote, setLoadingRemote] = useState(false);

  const [title, setTitle] = useState("");
  const [dateEnabled, setDateEnabled] = useState(false);
  const [timeEnabled, setTimeEnabled] = useState(false);
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (task) return;
    let cancelled = false;
    setLoadingRemote(true);
    void (async () => {
      try {
        const raw = (await getTaskById(id)) as Record<string, unknown>;
        if (cancelled) return;
        const pid = String(raw.pillar_id ?? "");
        await LocalDB.upsertTask(apiToTaskRow(raw, pid, true));
        useTaskStore.getState().updateTaskInStore(normalizeTaskFromApi(raw));
      } catch {
        /* offline or missing */
      } finally {
        if (!cancelled) setLoadingRemote(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, task]);

  useEffect(() => {
    if (!task) return;
    setTitle(task.title ?? "");
    if (task.dueDate) {
      const parsed = new Date(task.dueDate);
      if (!Number.isNaN(parsed.getTime())) {
        setDate(parsed);
        setTime(toTimeString(parsed));
        setDateEnabled(true);
        setTimeEnabled(true);
      }
    }
  }, [task]);

  const computedDeadline = useMemo(() => {
    const baseDate = dateEnabled ? date ?? new Date() : timeEnabled ? new Date() : null;
    if (!baseDate) return null;
    return combineDateTime(baseDate, timeEnabled ? time : null);
  }, [dateEnabled, date, timeEnabled, time]);

  const isDirty = useMemo(() => {
    const originalDeadline = normalizeDeadline(task?.dueDate ?? null);
    return (
      title.trim() !== (task?.title ?? "") ||
      originalDeadline !== computedDeadline
    );
  }, [title, task, computedDeadline]);

  const handleSave = async () => {
    if (!id || !task || !isDirty) return;
    try {
      setSaving(true);
      const row = await LocalDB.getTaskById(id);
      if (row?.isLocal === 1) {
        await LocalDB.patchTask(id, {
          title: title.trim(),
          deadline: computedDeadline ?? undefined,
          synced: 0
        });
        useTaskStore.getState().updateTaskInStore(
          normalizeTaskFromApi({
            ...row,
            title: title.trim(),
            deadline: computedDeadline ?? undefined
          } as Record<string, unknown>)
        );
        navigate(-1);
        return;
      }
      const updated = (await updateTask(id, {
        title: title.trim(),
        deadline: computedDeadline
      })) as Record<string, unknown>;
      const pid = String(updated.pillar_id ?? "");
      await LocalDB.upsertTask(apiToTaskRow(updated, pid, true));
      useTaskStore.getState().updateTaskInStore(normalizeTaskFromApi(updated));
      navigate(-1);
    } catch (err) {
      console.error(err);
      const r = await LocalDB.getTaskById(id);
      if (r) {
        await LocalDB.patchTask(id, { synced: 0 });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      setSaving(true);
      await deleteTaskFromStore(id);
      navigate(-1);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    const confirmed = window.confirm("Delete this task?");
    if (!confirmed) return;
    void handleDelete();
  };

  if (!id) {
    return (
      <div className="min-h-screen p-6 text-white">
        <p className="text-sm text-white/60">Invalid task.</p>
      </div>
    );
  }

  if (!task && loadingRemote) {
    return (
      <div className="min-h-screen p-6 text-white">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="button-press text-sm text-white/70 transition-transform duration-150"
        >
          ← Back
        </button>
        <p className="mt-6 text-sm text-white/60">Loading task...</p>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen p-6 text-white">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="button-press text-sm text-white/70 transition-transform duration-150"
        >
          ← Back
        </button>
        <p className="mt-6 text-sm text-white/60">Task not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-6 text-white">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="button-press text-sm text-white/70 transition-transform duration-150"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={!isDirty || saving}
          className="button-press text-sm transition-transform duration-150 disabled:opacity-40"
          style={{
            color: isDirty ? "var(--accent-primary)" : "var(--text-tertiary)"
          }}
        >
          Save
        </button>
      </div>

      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={40}
        className="w-full border-b py-3 text-lg font-semibold outline-none"
        style={{
          background: "transparent",
          color: "var(--text-primary)",
          borderColor: "var(--separator)"
        }}
      />

      <div className="mt-4 overflow-hidden rounded-xl" style={{ background: "var(--bg-tertiary)" }}>
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <p className="text-sm" style={{ color: "var(--text-primary)" }}>
              Date
            </p>
            {dateEnabled && (
              <p className="text-xs" style={{ color: "var(--accent-primary)" }}>
                {date ? date.toDateString() : "Select date"}
              </p>
            )}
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
          <div className="p-3">
            <CalendarPicker
              value={date}
              onChange={(newDate) => {
                setDate(newDate);
                if (timeEnabled && !time) {
                  setTime("12:00 PM");
                }
              }}
            />
          </div>
        )}

        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-sm" style={{ color: "var(--text-primary)" }}>
              Time
            </p>
            {timeEnabled && (
              <p className="text-xs" style={{ color: "var(--accent-primary)" }}>
                {time || "Set time"}
              </p>
            )}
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
          <div className="p-3 pt-0">
            <TimePicker
              value={time ?? undefined}
              onChange={(newTime) => {
                setTime(newTime);
                if (dateEnabled && !date) {
                  setDate(new Date());
                }
              }}
            />
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={confirmDelete}
        className="mt-6 text-red-500"
      >
        Delete Task
      </button>
    </div>
  );
};

export default TaskDetail;
