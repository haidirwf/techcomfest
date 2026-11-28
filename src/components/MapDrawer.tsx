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
        <span className="font-mono-data text-[11px] text-[#c3c3cc]">{project.id}</span>
        <h3 className="mt-0.5 text-sm font-medium leading-snug text-[#ededf3]">
          {project.title}
        </h3>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <StatusBadge status={project.computed_status} />
        <span className="rounded-[40px] bg-[#272735] px-2 py-0.5 text-[11px] text-[#c3c3cc]">
          {project.category}
        </span>
        <span className="rounded-[40px] bg-[#272735] px-2 py-0.5 text-[11px] text-[#c3c3cc]">
          Kec. {project.region_name}
        </span>
      </div>

      {project.is_anomaly && (
        <div className="mt-3 rounded-[8px] border border-rose-500/30 bg-rose-500/10 px-3 py-2">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-rose-400">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span>{project.anomaly_triggers.length} Pemicu Anomali Terdeteksi</span>
          </div>
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-[8px] bg-[#171721] p-2.5">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-[#c3c3cc]">
            Nilai Kontrak
          </span>
          <p className="font-mono-data mt-0.5 text-xs font-medium text-[#ededf3]">
            {formatRupiah(project.budget_rp, true)}
          </p>
        </div>
        <div>
          <span className="text-[10px] uppercase tracking-wider text-[#c3c3cc]">Volume</span>
          <p className="font-mono-data mt-0.5 text-xs font-medium text-[#ededf3]">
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

      <div className="mt-3 flex items-center gap-1.5 border-t border-[#e2e3ed]/10 pt-2.5 text-[11px] text-[#c3c3cc]">
        <Building2 className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{project.contractor}</span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="font-mono-data text-[11px] text-[#c3c3cc]">
          {project.audit_total} audit warga
        </span>
        <Link
          to={`/project/${project.id}`}
          className="inline-flex items-center gap-1.5 rounded-[32px] bg-[#5266eb] px-4 py-1.5 text-xs font-normal text-white transition-opacity hover:opacity-90"
        >
          <span>Lihat Detail</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
