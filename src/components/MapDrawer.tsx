import { ArrowRight, Building2, Calendar, MapPin, ShieldAlert, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatRupiah } from '../lib/anomaly';
import type { EnrichedProject } from '../types';
import { ProgressPair } from './ProgressPair';
import { StatusBadge } from './StatusBadge';

interface MapDrawerProps {
  project: EnrichedProject | null;
  onClose: () => void;
}

export function MapDrawer({ project, onClose }: MapDrawerProps) {
  if (!project) return null;

  return (
    <aside
      key={project.id}
      className="animate-drawer-in fixed inset-x-3 bottom-3 z-[900] max-h-[75vh] overflow-y-auto rounded-[12px] border border-[#e2e3ed]/14 bg-[#1e1e2a] p-5 md:inset-x-auto md:right-4 md:top-20 md:bottom-4 md:w-[390px] md:max-h-none"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <span className="font-mono-data text-xs text-[#c3c3cc]">{project.id}</span>
          <h2 className="text-lg font-medium leading-snug text-[#ededf3]">
            {project.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup panel ringkasan"
          className="rounded-full bg-[#272735] p-1.5 text-[#c3c3cc] transition-colors hover:text-[#ededf3]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <StatusBadge status={project.computed_status} />
        <span className="rounded-[40px] bg-[#272735] px-2.5 py-1 text-xs text-[#c3c3cc]">
          {project.category}
        </span>
        <span className="rounded-[40px] bg-[#272735] px-2.5 py-1 text-xs text-[#c3c3cc]">
          Kec. {project.region_name}
        </span>
      </div>

      {project.is_anomaly && (
        <div className="mt-4 rounded-[12px] border border-rose-500/30 bg-rose-500/10 p-3.5">
          <div className="flex items-center gap-2 text-xs font-medium text-rose-400">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{project.anomaly_triggers.length} Pemicu Anomali Terdeteksi</span>
          </div>
          <ul className="mt-2 space-y-1 text-xs text-[#ededf3]/90">
            {project.anomaly_triggers.map((t) => (
              <li key={t.type}>• {t.label}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3 rounded-[12px] bg-[#171721] p-3.5">
        <div>
          <span className="text-[11px] text-[#c3c3cc]">Nilai Kontrak</span>
          <p className="font-mono-data mt-0.5 text-sm font-medium text-[#ededf3]">
            {formatRupiah(project.budget_rp, true)}
          </p>
        </div>
        <div>
          <span className="text-[11px] text-[#c3c3cc]">Volume & Biaya/Unit</span>
          <p className="font-mono-data mt-0.5 text-sm font-medium text-[#ededf3]">
            {project.volume} {project.unit}
          </p>
          <p className="font-mono-data text-[11px] text-[#c3c3cc]">
            {formatRupiah(project.cost_per_unit, true)}/{project.unit}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <ProgressPair
          budgetPct={project.budget_absorbed_pct}
          physicalPct={project.physical_progress_pct}
        />
      </div>

      <div className="mt-5 space-y-2.5 border-t border-[#e2e3ed]/10 pt-4 text-xs text-[#c3c3cc]">
        <div className="flex items-center gap-2">
          <Building2 className="h-3.5 w-3.5 shrink-0 text-[#c3c3cc]" />
          <span>Kontraktor: <strong className="font-medium text-[#ededf3]">{project.contractor}</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-[#c3c3cc]" />
          <span className="font-mono-data">
            {project.start_date} s/d {project.end_date}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#c3c3cc]" />
          <span className="font-mono-data">
            {project.lat.toFixed(4)}, {project.lng.toFixed(4)}
          </span>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <div className="text-xs text-[#c3c3cc]">
          Audit Warga:{' '}
          <span className="font-mono-data text-[#ededf3]">{project.audit_total} laporan</span>
        </div>
        <Link
          to={`/project/${project.id}`}
          className="inline-flex items-center gap-2 rounded-[32px] bg-[#5266eb] px-5 py-2.5 text-sm font-normal text-white transition-opacity hover:opacity-90"
        >
          <span>Lihat Detail</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </aside>
  );
}
