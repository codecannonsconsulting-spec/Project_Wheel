export const getDeadlineStatus = (task: any) => {
  const deadline = task.deadline ?? task.dueDate;
  if (!deadline) {
    return "missing_deadline";
  }

  const now = new Date();
  const deadlineDate = new Date(deadline);

  if (deadlineDate < now) {
    return "deadline_missed";
  }

  const diff = deadlineDate.getTime() - now.getTime();
  const hours = diff / (1000 * 60 * 60);

  if (hours <= 6) {
    return "deadline_soon";
  }

  return "normal";
};
