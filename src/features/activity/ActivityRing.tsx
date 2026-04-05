import { useEffect, useState } from "react";

type ActivityRingProps = {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
};

const ActivityRing = ({
  progress,
  size = 120,
  strokeWidth = 10,
  color = "#a855f7"
}: ActivityRingProps) => {
  const [pulse, setPulse] = useState(false);
  const clamped = Math.min(100, Math.max(0, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const center = size / 2;
  useEffect(() => {
    setPulse(true);
    const timer = window.setTimeout(() => setPulse(false), 200);
    return () => window.clearTimeout(timer);
  }, [progress]);

  return (
    <div
      className="relative mx-auto transition-transform duration-200"
      style={{ width: size, height: size, transform: pulse ? "scale(1.05)" : "scale(1)" }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="var(--bg-tertiary)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
          style={{
            transition: "stroke-dashoffset 0.6s ease-out"
          }}
        />
        <text
          x={center}
          y={center}
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--text-primary)"
          fontSize={Math.max(12, size * 0.18)}
          fontWeight={600}
        >
          {Math.round(clamped)}%
        </text>
      </svg>
    </div>
  );
};

export default ActivityRing;
