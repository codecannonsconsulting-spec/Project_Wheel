import { GoalType } from "../types/types";

export const goalsConfig: Array<{ id: GoalType; color: string; label: string }> =
  [
    { id: "spiritual", color: "#bf5af2", label: "Spirit" },
    { id: "finance", color: "#ffd60a", label: "Finance" },
    { id: "family", color: "#30d158", label: "Family" },
    { id: "job", color: "#00c7ff", label: "Career" },
    { id: "health", color: "#ff2d55", label: "Health" }
  ];
