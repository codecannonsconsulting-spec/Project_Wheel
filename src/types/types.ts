export type GoalType =
  | "health"
  | "job"
  | "family"
  | "finance"
  | "spiritual";

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  pillar_id: string;
  title: string;
  completed: boolean;
  eta?: number;
  dueDate?: string | null;
  isDaily?: boolean;
  subtasks: Subtask[];
}

export interface GoalsState {
  health: Task[];
  job: Task[];
  family: Task[];
  finance: Task[];
  spiritual: Task[];
}

export interface AppState {
  goals: GoalsState;
  selectedGoal: GoalType;
  streak: number;
  xp: number;
}

export type AppAction =
  | { type: "SELECT_GOAL"; payload: GoalType }
  | { type: "ADD_TASK"; goal: GoalType; task: Task }
  | { type: "DELETE_TASK"; goal: GoalType; taskId: string }
  | { type: "TOGGLE_TASK"; goal: GoalType; taskId: string }
  | { type: "ADD_SUBTASK"; goal: GoalType; taskId: string; subtask: Subtask }
  | { type: "TOGGLE_SUBTASK"; goal: GoalType; taskId: string; subtaskId: string }
  | { type: "REORDER_TASKS"; goal: GoalType; tasks: Task[] };
