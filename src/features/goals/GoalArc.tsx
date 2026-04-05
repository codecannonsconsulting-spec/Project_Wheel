import { motion } from "framer-motion";

interface GoalArcProps {
  label: string;
  progress: number;
  isSelected: boolean;
  color: string;
  onSelect: () => void;
}

const ARC_RADIUS = 34;
const ARC_CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS;

export const GoalArc = ({
  label,
  progress,
  isSelected,
  color,
  onSelect
}: GoalArcProps) => {
  const offset = ARC_CIRCUMFERENCE * (1 - progress / 100);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex items-center gap-4 rounded-2xl px-4 py-3 transition ${
        isSelected ? "bg-slate-800/80" : "bg-slate-900/40 hover:bg-slate-800/60"
      }`}
    >
      <svg width="88" height="88" viewBox="0 0 88 88">
        <circle
          cx="44"
          cy="44"
          r={ARC_RADIUS}
          stroke="rgba(148, 163, 184, 0.25)"
          strokeWidth="8"
          fill="none"
        />
        <motion.circle
          cx="44"
          cy="44"
          r={ARC_RADIUS}
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={ARC_CIRCUMFERENCE}
          animate={{ strokeDashoffset: offset }}
          transition={{ type: "spring", stiffness: 160, damping: 20 }}
        />
      </svg>
      <div className="text-left">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
          {label}
        </p>
        <p className="text-2xl font-semibold text-white">{progress}%</p>
      </div>
    </button>
  );
};
