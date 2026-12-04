import { useEffect, useState } from 'react';

export function ProgressPair({
  budgetPct,
  physicalPct,
}: {
  budgetPct: number;
  physicalPct: number;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const gap = budgetPct - physicalPct;
  const hasGapAnomaly = gap >= 20;
  const targetBudget = mounted ? Math.min(100, Math.max(0, budgetPct)) : 0;
  const targetPhysical = mounted ? Math.min(100, Math.max(0, physicalPct)) : 0;

  return (
    <div className="space-y-2.5">
      <div>
        <div className="mb-1 flex items-center justify-between text-[12px]">
          <span className="text-[var(--text-2)]">Serapan Anggaran</span>
          <span className="font-mono-data font-medium text-[var(--text)]">{budgetPct}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-[var(--r-full)] bg-[var(--surface-3)]">
          <div
            className="h-full rounded-[var(--r-full)] bg-[var(--accent)] transition-all duration-700 ease-out"
            style={{ width: `${targetBudget}%` }}
          />
        </div>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-[12px]">
          <span className="text-[var(--text-2)]">Progres Fisik Lapangan</span>
          <span
            className={`font-mono-data font-medium ${
              hasGapAnomaly ? 'text-[var(--red)]' : 'text-[var(--green)]'
            }`}
          >
            {physicalPct}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-[var(--r-full)] bg-[var(--surface-3)]">
          <div
            className={`h-full rounded-[var(--r-full)] transition-all duration-700 ease-out ${
              hasGapAnomaly ? 'bg-[var(--red)]' : 'bg-[var(--green)]'
            }`}
            style={{ width: `${targetPhysical}%` }}
          />
        </div>
      </div>

      {hasGapAnomaly && (
        <p className="text-[11px] text-[var(--red)]">
          Selisih serapan terhadap fisik: <span className="font-mono-data">{gap}%</span> (melewati ambang 20%)
        </p>
      )}
    </div>
  );
}
