import { ArrowRight, Building2, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatRupiah } from '../lib/anomaly';
import type { EnrichedProject } from '../types';
import { ProgressPair } from './ProgressPair';
import { StatusBadge } from './StatusBadge';

export function ProjectPopupCard({ project }: { project: EnrichedProject }) {
  return (
    <div className="w-[295px] p-4 sm:w-[335px]">
      <div className="pr-5">
        <span className="font-mono-data text-[11px] text-[var(--text-3)]">{project.id}</span>
        <h3 className="mt-0.5 text-[14px] font-semibold leading-snug text-[var(--text)]">
          {project.title}
        </h3>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <StatusBadge status={project.computed_status} />
        <span className="rounded-[var(--r-xs)] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[11px] text-[var(--text-2)]">
          {project.category}
        </span>
        <span className="rounded-[var(--r-xs)] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[11px] text-[var(--text-2)]">
          Kec. {project.region_name}
        </span>
      </div>

      {project.is_anomaly && (
        <div className="mt-3 rounded-[var(--r-sm)] border border-[color-mix(in_srgb,var(--red)_30%,transparent)] bg-[color-mix(in_srgb,var(--red)_10%,transparent)] px-3 py-2">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--red)]">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span>{project.anomaly_triggers.length} Pemicu Anomali Terdeteksi</span>
          </div>
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] p-2.5">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
            Nilai Kontrak
          </span>
          <p className="font-mono-data mt-0.5 text-[12px] font-medium text-[var(--text)]">
            {formatRupiah(project.budget_rp, true)}
          </p>
        </div>
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
            Volume
          </span>
          <p className="font-mono-data mt-0.5 text-[12px] font-medium text-[var(--text)]">
            {project.volume} {project.unit}
          </p>
        </div>
      </div>

      <div className="mt-3">
        <ProgressPair
          budgetPct={project.budget_absorbed_pct}
          physicalPct={project.physical_progress_pct}
        />
      </div>

      <div className="mt-3 flex items-center gap-1.5 border-t border-[var(--divider)] pt-2.5 text-[11px] text-[var(--text-2)]">
        <Building2 className="h-3.5 w-3.5 shrink-0 text-[var(--text-3)]" />
        <span className="truncate">{project.contractor}</span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="font-mono-data text-[11px] text-[var(--text-3)]">
          {project.audit_total} audit warga
        </span>
        <Link to={`/project/${project.id}`} className="btn btn-primary btn-sm">
          <span>Lihat Detail</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
