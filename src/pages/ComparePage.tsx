import { ArrowRight, GitCompare } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatusBadge } from '../components/StatusBadge';
import { useData } from '../context/DataContext';
import { formatRupiah } from '../lib/anomaly';
import type { EnrichedProject, ProjectCategory } from '../types';

interface RegionMetrics {
  regionName: string;
  totalBudget: number;
  projectCount: number;
  onTimePct: number;
  avgRoadCostPerKm: number;
  anomalyCount: number;
  avgBudgetPct: number;
  avgPhysicalPct: number;
  projects: EnrichedProject[];
}

function computeRegionMetrics(
  regionId: string,
  regionName: string,
  allProjects: EnrichedProject[]
): RegionMetrics {
  const projects = allProjects.filter((p) => p.region_id === regionId);
  const projectCount = projects.length;
  const totalBudget = projects.reduce((acc, p) => acc + p.budget_rp, 0);
  const onTimeCount = projects.filter(
    (p) => p.computed_status === 'on_track' || p.computed_status === 'completed'
  ).length;
  const onTimePct = projectCount > 0 ? Math.round((onTimeCount / projectCount) * 100) : 0;

  const roadKmProjects = projects.filter(
    (p) => p.category === 'Jalan' && p.unit.toLowerCase() === 'km' && p.volume > 0
  );
  const avgRoadCostPerKm =
    roadKmProjects.length > 0
      ? roadKmProjects.reduce((acc, p) => acc + p.cost_per_unit, 0) / roadKmProjects.length
      : 0;

  const anomalyCount = projects.filter((p) => p.computed_status === 'anomaly').length;
  const avgBudgetPct =
    projectCount > 0
      ? Math.round(projects.reduce((acc, p) => acc + p.budget_absorbed_pct, 0) / projectCount)
      : 0;
  const avgPhysicalPct =
    projectCount > 0
      ? Math.round(projects.reduce((acc, p) => acc + p.physical_progress_pct, 0) / projectCount)
      : 0;

  return {
    regionName,
    totalBudget,
    projectCount,
    onTimePct,
    avgRoadCostPerKm,
    anomalyCount,
    avgBudgetPct,
    avgPhysicalPct,
    projects,
  };
}

export function ComparePage() {
  const { regions, projects, loading } = useData();
  const [regionAId, setRegionAId] = useState<string>('reg-tembalang');
  const [regionBId, setRegionBId] = useState<string>('reg-pedurungan');

  const effectiveA = regions.some((r) => r.id === regionAId)
    ? regionAId
    : regions[0]?.id ?? '';
  const effectiveB = regions.some((r) => r.id === regionBId)
    ? regionBId
    : regions[1]?.id ?? regions[0]?.id ?? '';

  const regionA = regions.find((r) => r.id === effectiveA);
  const regionB = regions.find((r) => r.id === effectiveB);

  const metricsA = useMemo(
    () => computeRegionMetrics(effectiveA, regionA?.name ?? 'Wilayah A', projects),
    [effectiveA, regionA, projects]
  );

  const metricsB = useMemo(
    () => computeRegionMetrics(effectiveB, regionB?.name ?? 'Wilayah B', projects),
    [effectiveB, regionB, projects]
  );

  const categoryChartData = useMemo(() => {
    const categories: ProjectCategory[] = ['Jalan', 'Jembatan', 'Drainase', 'Fasum'];
    return categories.map((cat) => {
      const sumA = metricsA.projects
        .filter((p) => p.category === cat)
        .reduce((acc, p) => acc + p.budget_rp, 0);
      const sumB = metricsB.projects
        .filter((p) => p.category === cat)
        .reduce((acc, p) => acc + p.budget_rp, 0);
      return {
        category: cat,
        [metricsA.regionName]: Number((sumA / 1_000_000_000).toFixed(2)),
        [metricsB.regionName]: Number((sumB / 1_000_000_000).toFixed(2)),
      };
    });
  }, [metricsA, metricsB]);

  const progressGapData = useMemo(() => {
    return [
      {
        region: `Kec. ${metricsA.regionName}`,
        'Serapan Anggaran (%)': metricsA.avgBudgetPct,
        'Progres Fisik (%)': metricsA.avgPhysicalPct,
      },
      {
        region: `Kec. ${metricsB.regionName}`,
        'Serapan Anggaran (%)': metricsB.avgBudgetPct,
        'Progres Fisik (%)': metricsB.avgPhysicalPct,
      },
    ];
  }, [metricsA, metricsB]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12 text-sm text-[#c3c3cc]">
        Memuat data komparasi spasial...
      </div>
    );
  }

  return (
    <main className="animate-fade-in-up mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      {/* Header & Region Selectors */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#c3c3cc]">
            <GitCompare className="h-3.5 w-3.5 text-[#5266eb]" />
            <span>Komparasi Spasial Antar Kecamatan</span>
          </div>
          <h1 className="mt-2 text-2xl font-medium tracking-tight text-[#ededf3] sm:text-3xl">
            Efisiensi Anggaran & Realisasi Wilayah
          </h1>
          <p className="mt-1.5 text-sm text-[#c3c3cc]">
            Bandingkan alokasi dana, biaya satuan infrastruktur, dan tingkat anomali secara berdampingan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#c3c3cc]">
              Wilayah A
            </label>
            <select
              value={effectiveA}
              onChange={(e) => setRegionAId(e.target.value)}
              className="rounded-[32px] border border-[#e2e3ed]/20 bg-[#1e1e2a] px-4 py-2 text-sm text-[#ededf3] focus:border-[#5266eb] focus:outline-none"
            >
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  Kec. {r.name}
                </option>
              ))}
            </select>
          </div>

          <span className="mt-5 text-xs font-medium text-[#c3c3cc]">vs</span>

          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#c3c3cc]">
              Wilayah B
            </label>
            <select
              value={effectiveB}
              onChange={(e) => setRegionBId(e.target.value)}
              className="rounded-[32px] border border-[#e2e3ed]/20 bg-[#1e1e2a] px-4 py-2 text-sm text-[#ededf3] focus:border-[#5266eb] focus:outline-none"
            >
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  Kec. {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Side-by-Side Metric Cards */}
      <section className="mt-8 grid gap-6 md:grid-cols-2">
        {[
          { label: 'Wilayah A', data: metricsA, accent: '#5266eb' },
          { label: 'Wilayah B', data: metricsB, accent: '#22c55e' },
        ].map(({ label, data, accent }) => (
          <div
            key={label}
            className="rounded-[12px] border border-[#e2e3ed]/10 bg-[#1e1e2a] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-[#e2e3ed]/10 pb-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-[#c3c3cc]">{label}</span>
                <h2 className="mt-0.5 text-xl font-medium text-[#ededf3]">
                  Kec. {data.regionName}
                </h2>
              </div>
              <span
                className="h-3 w-8 rounded-full"
                style={{ backgroundColor: accent }}
              />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-5">
              <div className="rounded-[12px] bg-[#171721] p-4">
                <span className="text-xs text-[#c3c3cc]">Total Anggaran</span>
                <p className="font-mono-data mt-1 text-lg font-medium text-[#ededf3]">
                  {formatRupiah(data.totalBudget, true)}
                </p>
              </div>
              <div className="rounded-[12px] bg-[#171721] p-4">
                <span className="text-xs text-[#c3c3cc]">Jumlah Proyek</span>
                <p className="font-mono-data mt-1 text-lg font-medium text-[#ededf3]">
                  {data.projectCount} proyek
                </p>
              </div>
              <div className="rounded-[12px] bg-[#171721] p-4">
                <span className="text-xs text-[#c3c3cc]">Ketepatan Waktu</span>
                <p className="font-mono-data mt-1 text-lg font-medium text-emerald-400">
                  {data.onTimePct}%
                </p>
              </div>
              <div className="rounded-[12px] bg-[#171721] p-4">
                <span className="text-xs text-[#c3c3cc]">Proyek Anomali</span>
                <p
                  className={`font-mono-data mt-1 text-lg font-medium ${
                    data.anomalyCount > 0 ? 'text-rose-400' : 'text-[#ededf3]'
                  }`}
                >
                  {data.anomalyCount} proyek
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-[12px] bg-[#171721] p-4">
              <span className="text-xs text-[#c3c3cc]">
                Rata-rata Biaya per Satuan Jalan (Rp/km)
              </span>
              <p className="font-mono-data mt-1 text-base font-medium text-[#ededf3]">
                {data.avgRoadCostPerKm > 0
                  ? `${formatRupiah(data.avgRoadCostPerKm, true)} / km`
                  : 'Belum ada proyek jalan (km)'}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Recharts Visualizations */}
      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-[12px] border border-[#e2e3ed]/10 bg-[#1e1e2a] p-6 sm:p-8">
          <h3 className="text-base font-medium text-[#ededf3]">
            Alokasi Anggaran per Kategori (Miliar Rp)
          </h3>
          <p className="mt-1 text-xs text-[#c3c3cc]">
            Perbandingan nilai kontrak infrastruktur berdasarkan sektor
          </p>
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(226,227,237,0.08)" />
                <XAxis dataKey="category" stroke="#c3c3cc" fontSize={12} />
                <YAxis stroke="#c3c3cc" fontSize={12} unit="M" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171721',
                    borderColor: 'rgba(226,227,237,0.16)',
                    borderRadius: '12px',
                    color: '#ededf3',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#ededf3' }} />
                <Bar dataKey={metricsA.regionName} fill="#5266eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey={metricsB.regionName} fill="#22c55e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[12px] border border-[#e2e3ed]/10 bg-[#1e1e2a] p-6 sm:p-8">
          <h3 className="text-base font-medium text-[#ededf3]">
            Rata-rata Gap Serapan Dana vs Progres Fisik (%)
          </h3>
          <p className="mt-1 text-xs text-[#c3c3cc]">
            Selisih tinggi antara serapan dana dan progres fisik mengindikasikan risiko efisiensi
          </p>
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progressGapData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(226,227,237,0.08)" />
                <XAxis dataKey="region" stroke="#c3c3cc" fontSize={12} />
                <YAxis stroke="#c3c3cc" fontSize={12} domain={[0, 100]} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171721',
                    borderColor: 'rgba(226,227,237,0.16)',
                    borderRadius: '12px',
                    color: '#ededf3',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#ededf3' }} />
                <Bar dataKey="Serapan Anggaran (%)" fill="#5266eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Progres Fisik (%)" fill="#eab308" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Project Lists per Region */}
      <section className="mt-8 grid gap-6 md:grid-cols-2">
        {[metricsA, metricsB].map((regionData, idx) => (
          <div
            key={`${regionData.regionName}-${idx}`}
            className="rounded-[12px] border border-[#e2e3ed]/10 bg-[#1e1e2a] p-6"
          >
            <h3 className="text-base font-medium text-[#ededf3]">
              Daftar Proyek Kec. {regionData.regionName}
            </h3>
            <div className="mt-4 space-y-3">
              {regionData.projects.map((proj) => (
                <Link
                  key={proj.id}
                  to={`/project/${proj.id}`}
                  className="flex items-center justify-between gap-3 rounded-[12px] bg-[#171721] p-3.5 transition-colors hover:bg-[#272735]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#ededf3]">
                      {proj.title}
                    </p>
                    <p className="font-mono-data mt-1 text-xs text-[#c3c3cc]">
                      {proj.category} • {formatRupiah(proj.budget_rp, true)} • Fisik{' '}
                      {proj.physical_progress_pct}%
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={proj.computed_status} />
                    <ArrowRight className="h-4 w-4 text-[#c3c3cc]" />
                  </div>
                </Link>
              ))}
              {regionData.projects.length === 0 && (
                <p className="text-xs text-[#c3c3cc]">Belum ada proyek pada wilayah ini.</p>
              )}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
