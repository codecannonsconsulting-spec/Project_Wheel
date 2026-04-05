import { goalsConfig } from "../../utils/goals";

const GoalLegend = () => {
  return (
    <div className="mt-6 space-y-3">
      {goalsConfig.map((goal) => (
        <div key={goal.id} className="flex items-center gap-3">
          <span
            className="h-4 w-4 rounded-full"
            style={{ background: goal.color }}
          />
          <span className="text-lg text-slate-100">{goal.label}</span>
        </div>
      ))}
    </div>
  );
};

export default GoalLegend;
