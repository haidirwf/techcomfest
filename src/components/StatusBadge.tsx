import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { getStatusMeta } from '../lib/anomaly';
import type { ProjectStatus } from '../types';

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const meta = getStatusMeta(status);

  const Icon =
    status === 'anomaly'
      ? AlertTriangle
      : status === 'overdue'
        ? Clock
        : CheckCircle2;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[var(--r-xs)] border px-2 py-0.5 text-[11.5px] font-medium ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{meta.label}</span>
    </span>
  );
}
