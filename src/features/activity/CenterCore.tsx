export const CenterCore = () => {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
        Center Core
      </p>
      <div className="flex items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-semibold text-white">0%</h1>
          <p className="text-sm text-slate-400">Life Score</p>
        </div>
        <div className="flex gap-6">
          <div>
            <p className="text-xl font-semibold text-white">0</p>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
              Streak
            </p>
          </div>
          <div>
            <p className="text-xl font-semibold text-white">0</p>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
              XP
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
