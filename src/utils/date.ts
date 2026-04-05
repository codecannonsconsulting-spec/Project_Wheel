/** Same logic as web `TaskDetail` — combine calendar date + "HH:mm AM/PM" string into ISO deadline. */
export const combineDateTime = (date: Date, time?: string | null) => {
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

export const normalizeDeadline = (value?: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
};

export const toTimeString = (date: Date) => {
  const hours24 = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const ampm = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${String(hours12).padStart(2, "0")}:${minutes} ${ampm}`;
};

export const statusLabel = (status: string, nearest: string | null) => {
  if (nearest) {
    const d = new Date(nearest);
    if (!Number.isNaN(d.getTime())) {
      return `Next: ${d.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })}`;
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
