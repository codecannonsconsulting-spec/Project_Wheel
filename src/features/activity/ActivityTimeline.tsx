export const ActivityTimeline = () => {
  const activities = [
    "Synced local storage snapshot.",
    "Awaiting next focus session.",
    "Momentum building across goals."
  ];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
          Activity Timeline
        </p>
        <h2 className="text-2xl font-semibold text-white">Recent Pulses</h2>
      </div>
      <div className="flex flex-col gap-3">
        {activities.map((activity) => (
          <div
            key={activity}
            className="rounded-2xl border border-slate-800/60 bg-slate-900/60 px-4 py-3 text-sm text-slate-300"
          >
            {activity}
          </div>
        ))}
      </div>
    </div>
  );
};
