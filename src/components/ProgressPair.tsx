export function ProgressPair({
  budgetPct,
  physicalPct,
}: {
  budgetPct: number;
  physicalPct: number;
}) {
  const gap = budgetPct - physicalPct;
  const hasGapAnomaly = gap >= 20;

  return (
    <div className="space-y-2.5">
      <div>
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-[#c3c3cc]">Serapan Anggaran</span>
          <span className="font-mono-data font-medium text-[#ededf3]">{budgetPct}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#272735]">
          <div
            className="h-full rounded-full bg-[#5266eb] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, budgetPct))}%` }}
          />
        </div>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-[#c3c3cc]">Progres Fisik Lapangan</span>
          <span
            className={`font-mono-data font-medium ${
              hasGapAnomaly ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {physicalPct}%
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#272735]">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              hasGapAnomaly ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, physicalPct))}%` }}
          />
        </div>
      </div>

      {hasGapAnomaly && (
        <p className="text-[11px] text-rose-400">
          Selisih serapan terhadap fisik: <span className="font-mono-data">{gap}%</span> (melewati ambang 20%)
        </p>
      )}
    </div>
  );
}
