import { GoalsState, Task } from "../types/types";

const clamp = (value: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, value));

export const calculateGoalProgress = (tasks: Task[]): number => {
  if (tasks.length === 0) {
    return 0;
  }

  const taskCount = tasks.length;
  const subtaskCount = tasks.reduce(
    (total, task) => total + task.subtasks.length,
    0
  );

  const completedTasks = tasks.filter((task) => task.completed).length;
  const completedSubtasks = tasks.reduce(
    (total, task) =>
      total + task.subtasks.filter((subtask) => subtask.completed).length,
    0
  );

  const totalItems = taskCount + subtaskCount;
  const completedItems = completedTasks + completedSubtasks;

  return clamp(Math.round((completedItems / totalItems) * 100));
};

export const calculateLifeScore = (goals: GoalsState): number => {
  const goalProgresses = Object.values(goals).map(calculateGoalProgress);
  if (goalProgresses.length === 0) {
    return 0;
  }
  const sum = goalProgresses.reduce((total, value) => total + value, 0);
  return clamp(Math.round(sum / goalProgresses.length));
};
