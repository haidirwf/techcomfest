import type {
  AnomalyTrigger,
  CitizenAudit,
  EnrichedProject,
  Project,
  ProjectStatus,
  Region,
} from '../types';

export function formatRupiah(amount: number, compact = false): string {
  if (compact) {
    if (amount >= 1_000_000_000_000) {
      return `Rp ${(amount / 1_000_000_000_000).toFixed(2)} T`;
    }
    if (amount >= 1_000_000_000) {
      return `Rp ${(amount / 1_000_000_000).toFixed(2)} M`;
    }
    if (amount >= 1_000_000) {
      return `Rp ${(amount / 1_000_000).toFixed(1)} Jt`;
    }
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Mesin Deteksi Anomali Otomatis (F4):
 * 1. Anomali Biaya (Mark-up): Biaya per Satuan > 125% dari rata-rata kategori + satuan yang sama.
 * 2. Anomali Serapan (Gap): Serapan Anggaran (%) - Progres Fisik (%) >= 20%.
 * 3. Anomali Warga: Total laporan >= 3 dan > 60% memilih "Tidak Sesuai" (mismatch).
 */
export function evaluateProjectsWithAnomalies(
  projects: Project[],
  regions: Region[],
  audits: CitizenAudit[]
): EnrichedProject[] {
  const regionMap = new Map(regions.map((r) => [r.id, r]));

  // Group cost per unit by category + unit
  const groupTotals = new Map<string, { sum: number; count: number }>();
  for (const p of projects) {
    const cpu = p.volume > 0 ? p.budget_rp / p.volume : 0;
    const key = `${p.category}::${p.unit.toLowerCase()}`;
    const existing = groupTotals.get(key) ?? { sum: 0, count: 0 };
    groupTotals.set(key, { sum: existing.sum + cpu, count: existing.count + 1 });
  }

  // Group audits by project_id
  const auditMap = new Map<string, CitizenAudit[]>();
  for (const a of audits) {
    const list = auditMap.get(a.project_id) ?? [];
    list.push(a);
    auditMap.set(a.project_id, list);
  }

  const now = new Date('2026-11-28T00:00:00Z');

  return projects.map((project) => {
    const region = regionMap.get(project.region_id);
    const costPerUnit = project.volume > 0 ? project.budget_rp / project.volume : 0;
    const key = `${project.category}::${project.unit.toLowerCase()}`;
    const group = groupTotals.get(key);
    const avgCostPerUnit = group && group.count > 0 ? group.sum / group.count : costPerUnit;

    const projectAudits = auditMap.get(project.id) ?? [];
    const totalAudits = projectAudits.length;
    const matchCount = projectAudits.filter((a) => a.verdict === 'match').length;
    const mismatchCount = projectAudits.filter((a) => a.verdict === 'mismatch').length;
    const matchPct = totalAudits > 0 ? Math.round((matchCount / totalAudits) * 100) : 100;
    const mismatchRatio = totalAudits > 0 ? mismatchCount / totalAudits : 0;

    const triggers: AnomalyTrigger[] = [];

    // 1. Anomali Biaya (Mark-up)
    if (group && group.count > 1 && avgCostPerUnit > 0 && costPerUnit > avgCostPerUnit * 1.25) {
      const ratioPct = Math.round((costPerUnit / avgCostPerUnit) * 100);
      triggers.push({
        type: 'cost',
        label: 'Anomali Biaya (Mark-up)',
        description: `Biaya per ${project.unit} sebesar ${formatRupiah(costPerUnit, true)}/${project.unit} mencapai ${ratioPct}% dari rata-rata kategori ${project.category} (${formatRupiah(avgCostPerUnit, true)}/${project.unit}).`,
        metricValue: `${ratioPct}%`,
        thresholdValue: '> 125%',
      });
    }

    // 2. Anomali Serapan (Gap)
    const gap = project.budget_absorbed_pct - project.physical_progress_pct;
    if (gap >= 20) {
      triggers.push({
        type: 'absorption',
        label: 'Anomali Serapan (Gap Realisasi)',
        description: `Serapan anggaran (${project.budget_absorbed_pct}%) melampaui progres fisik (${project.physical_progress_pct}%) dengan selisih ${gap}%.`,
        metricValue: `${gap}% gap`,
        thresholdValue: '>= 20%',
      });
    }

    // 3. Anomali Warga
    if (totalAudits >= 3 && mismatchRatio > 0.6) {
      const mismatchPct = Math.round(mismatchRatio * 100);
      triggers.push({
        type: 'citizen',
        label: 'Anomali Laporan Warga',
        description: `${mismatchCount} dari ${totalAudits} laporan Citizen Audit (${mismatchPct}%) menandai kondisi lapangan "Tidak Sesuai" dengan klaim progres.`,
        metricValue: `${mismatchPct}% tidak sesuai`,
        thresholdValue: '> 60% (min. 3 laporan)',
      });
    }

    const isAnomaly = triggers.length > 0;
    let computedStatus: ProjectStatus = project.status;

    if (isAnomaly) {
      computedStatus = 'anomaly';
    } else if (project.physical_progress_pct >= 100) {
      computedStatus = 'completed';
    } else if (new Date(project.end_date) < now && project.physical_progress_pct < 100) {
      computedStatus = 'overdue';
    } else {
      computedStatus = 'on_track';
    }

    return {
      ...project,
      region_name: region?.name ?? 'Tidak Diketahui',
      cost_per_unit: costPerUnit,
      category_avg_cost_per_unit: avgCostPerUnit,
      computed_status: computedStatus,
      is_anomaly: isAnomaly,
      anomaly_triggers: triggers,
      audit_total: totalAudits,
      audit_match_count: matchCount,
      audit_mismatch_count: mismatchCount,
      audit_match_pct: matchPct,
    };
  });
}

export function getStatusMeta(status: ProjectStatus): {
  label: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
} {
  switch (status) {
    case 'completed':
      return {
        label: 'Selesai',
        color: 'var(--green)',
        bgClass: 'bg-[color-mix(in_srgb,var(--green)_12%,transparent)]',
        textClass: 'text-[var(--green)]',
        borderClass: 'border-[color-mix(in_srgb,var(--green)_30%,transparent)]',
      };
    case 'on_track':
      return {
        label: 'Sesuai Jadwal',
        color: 'var(--green)',
        bgClass: 'bg-[color-mix(in_srgb,var(--green)_12%,transparent)]',
        textClass: 'text-[var(--green)]',
        borderClass: 'border-[color-mix(in_srgb,var(--green)_30%,transparent)]',
      };
    case 'overdue':
      return {
        label: 'Terlambat',
        color: 'var(--amber)',
        bgClass: 'bg-[color-mix(in_srgb,var(--amber)_12%,transparent)]',
        textClass: 'text-[var(--amber)]',
        borderClass: 'border-[color-mix(in_srgb,var(--amber)_30%,transparent)]',
      };
    case 'anomaly':
      return {
        label: 'Terdeteksi Anomali',
        color: 'var(--red)',
        bgClass: 'bg-[color-mix(in_srgb,var(--red)_12%,transparent)]',
        textClass: 'text-[var(--red)]',
        borderClass: 'border-[color-mix(in_srgb,var(--red)_30%,transparent)]',
      };
  }
}
