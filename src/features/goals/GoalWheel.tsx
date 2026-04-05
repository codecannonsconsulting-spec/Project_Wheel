import { useState } from "react";
import { GoalArc } from "./GoalArc";

const GOALS: Array<{ label: string; color: string }> = [
  { label: "Health", color: "#38bdf8" },
  { label: "Career", color: "#a78bfa" },
  { label: "Family", color: "#f472b6" },
  { label: "Finance", color: "#34d399" },
  { label: "Spirit", color: "#fbbf24" }
];

export const GoalWheel = () => {
  const [selected, setSelected] = useState(0);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
          Goal Wheel
        </p>
        <h2 className="text-2xl font-semibold text-white">
          Radial Progress Map
        </h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {GOALS.map((goal, index) => (
          <GoalArc
            key={goal.label}
            label={goal.label}
            progress={0}
            isSelected={selected === index}
            color={goal.color}
            onSelect={() => setSelected(index)}
          />
        ))}
      </div>
    </div>
  );
};
