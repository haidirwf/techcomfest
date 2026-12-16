import { ArrowRight, Check, Download, GitCompare, Share2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
import { downloadCsv } from '../lib/csv';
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
  const [searchParams, setSearchParams] = useSearchParams();
  const [copied, setCopied] = useState(false);
  const regionAId = searchParams.get('a') ?? 'reg-tembalang';
  const regionBId = searchParams.get('b') ?? 'reg-pedurungan';

  const setRegionAId = (id: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('a', id);
      return next;
    }, { replace: true });
  };

  const setRegionBId = (id: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('b', id);
      return next;
    }, { replace: true });
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleExportCompareCsv = () => {
    downloadCsv(
      `ruangpantau-komparasi-${metricsA.regionName}-vs-${metricsB.regionName}.csv`,
      [
        'Metrik',
        `Kec. ${metricsA.regionName}`,
        `Kec. ${metricsB.regionName}`,
      ],
      [
        ['Total Anggaran (Rp)', metricsA.totalBudget, metricsB.totalBudget],
        ['Jumlah Proyek', metricsA.projectCount, metricsB.projectCount],
        ['Rasio Tepat Waktu (%)', metricsA.onTimePct, metricsB.onTimePct],
        ['Rata-rata Biaya Jalan (Rp/km)', metricsA.avgRoadCostPerKm, metricsB.avgRoadCostPerKm],
        ['Proyek Anomali', metricsA.anomalyCount, metricsB.anomalyCount],
        ['Rata-rata Serapan Anggaran (%)', metricsA.avgBudgetPct, metricsB.avgBudgetPct],
        ['Rata-rata Progres Fisik (%)', metricsA.avgPhysicalPct, metricsB.avgPhysicalPct],
      ]
    );
  };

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
      <div className="mx-auto max-w-[1200px] px-4 py-12 text-[13.5px] text-[var(--text-2)] sm:px-6">
        Memuat data komparasi spasial...
      </div>
    );
  }

  return (
    <main className="animate-fade-in-up mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
      {/* Header & Region Selectors */}
      <section className="card relative overflow-hidden p-5 sm:p-8">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at top right, var(--accent-soft), transparent 60%)',
          }}
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
              <GitCompare className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Komparasi Spasial Antar Kecamatan</span>
            </div>
            <h1 className="mt-2 text-[23px] font-semibold tracking-[-0.015em] text-[var(--text)] sm:text-[28px]">
              Efisiensi Anggaran &amp; Realisasi Wilayah
            </h1>
            <p className="mt-1.5 max-w-2xl text-[13.5px] text-[var(--text-2)]">
              Bandingkan alokasi dana, biaya satuan infrastruktur, dan tingkat anomali secara
              berdampingan.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5 rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-end sm:gap-3">
            <div className="w-full sm:w-auto">
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Wilayah A
              </label>
              <select
                value={effectiveA}
                onChange={(e) => setRegionAId(e.target.value)}
                className="h-[34px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none sm:w-auto"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    Kec. {r.name}
                  </option>
                ))}
              </select>
            </div>

            <span className="hidden pb-2 text-[12px] font-medium text-[var(--text-3)] sm:inline">
              vs
            </span>

            <div className="w-full sm:w-auto">
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Wilayah B
              </label>
              <select
                value={effectiveB}
                onChange={(e) => setRegionBId(e.target.value)}
                className="h-[34px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none sm:w-auto"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    Kec. {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 pt-1 sm:pt-0">
              <button
                type="button"
                onClick={handleExportCompareCsv}
                className="btn btn-secondary btn-sm"
                title="Ekspor ringkasan komparasi ke CSV"
              >
                <Download className="h-3.5 w-3.5" />
                <span>CSV</span>
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="btn btn-secondary btn-sm"
                title="Salin tautan komparasi"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[var(--green)]" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
                <span>{copied ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Side-by-Side Metric Cards */}
      <section className="mt-6 grid gap-6 md:grid-cols-2">
        {[
          { label: 'Wilayah A', data: metricsA, accent: 'var(--accent)' },
          { label: 'Wilayah B', data: metricsB, accent: 'var(--green)' },
        ].map(({ label, data, accent }) => (
          <div key={label} className="card p-6">
            <div className="flex items-center justify-between border-b border-[var(--divider)] pb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                  {label}
                </span>
                <h2 className="mt-0.5 text-[19px] font-semibold text-[var(--text)]">
                  Kec. {data.regionName}
                </h2>
              </div>
              <span
                className="h-2.5 w-8 rounded-[var(--r-full)]"
                style={{ backgroundColor: accent }}
              />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3.5">
              <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4">
                <span className="text-[12px] text-[var(--text-2)]">Total Anggaran</span>
                <p className="font-mono-data mt-1 text-[17px] font-semibold text-[var(--text)]">
                  {formatRupiah(data.totalBudget, true)}
                </p>
              </div>
              <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4">
                <span className="text-[12px] text-[var(--text-2)]">Jumlah Proyek</span>
                <p className="font-mono-data mt-1 text-[17px] font-semibold text-[var(--text)]">
                  {data.projectCount} proyek
                </p>
              </div>
              <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4">
                <span className="text-[12px] text-[var(--text-2)]">Ketepatan Waktu</span>
                <p className="font-mono-data mt-1 text-[17px] font-semibold text-[var(--green)]">
                  {data.onTimePct}%
                </p>
              </div>
              <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4">
                <span className="text-[12px] text-[var(--text-2)]">Proyek Anomali</span>
                <p
                  className={`font-mono-data mt-1 text-[17px] font-semibold ${
                    data.anomalyCount > 0 ? 'text-[var(--red)]' : 'text-[var(--text)]'
                  }`}
                >
                  {data.anomalyCount} proyek
                </p>
              </div>
            </div>

            <div className="mt-3.5 rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4">
              <span className="text-[12px] text-[var(--text-2)]">
                Rata-rata Biaya per Satuan Jalan (Rp/km)
              </span>
              <p className="font-mono-data mt-1 text-[15px] font-semibold text-[var(--text)]">
                {data.avgRoadCostPerKm > 0
                  ? `${formatRupiah(data.avgRoadCostPerKm, true)} / km`
                  : 'Belum ada proyek jalan (km)'}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Recharts Visualizations */}
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card min-w-0 p-5 sm:p-6">
          <h3 className="text-[16px] font-semibold text-[var(--text)]">
            Alokasi Anggaran per Kategori (Miliar Rp)
          </h3>
          <p className="mt-1 text-[12.5px] text-[var(--text-2)]">
            Perbandingan nilai kontrak infrastruktur berdasarkan sektor
          </p>
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--divider)" />
                <XAxis dataKey="category" stroke="var(--text-3)" fontSize={12} />
                <YAxis stroke="var(--text-3)" fontSize={12} unit="M" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    borderRadius: '8px',
                    color: 'var(--text)',
                    fontSize: '12px',
                    boxShadow: 'var(--shadow-pop)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', color: 'var(--text-2)' }} />
                <Bar dataKey={metricsA.regionName} fill="var(--accent)" radius={[6, 6, 0, 0]} />
                <Bar dataKey={metricsB.regionName} fill="var(--green)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card min-w-0 p-5 sm:p-6">
          <h3 className="text-[16px] font-semibold text-[var(--text)]">
            Rata-rata Gap Serapan Dana vs Progres Fisik (%)
          </h3>
          <p className="mt-1 text-[12.5px] text-[var(--text-2)]">
            Selisih tinggi antara serapan dana dan progres fisik mengindikasikan risiko efisiensi
          </p>
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progressGapData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--divider)" />
                <XAxis dataKey="region" stroke="var(--text-3)" fontSize={12} />
                <YAxis stroke="var(--text-3)" fontSize={12} domain={[0, 100]} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    borderRadius: '8px',
                    color: 'var(--text)',
                    fontSize: '12px',
                    boxShadow: 'var(--shadow-pop)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', color: 'var(--text-2)' }} />
                <Bar dataKey="Serapan Anggaran (%)" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Progres Fisik (%)" fill="var(--amber)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Project Lists per Region */}
      <section className="mt-6 grid gap-6 md:grid-cols-2">
        {[metricsA, metricsB].map((regionData, idx) => (
          <div key={`${regionData.regionName}-${idx}`} className="card min-w-0 p-5 sm:p-6">
            <h3 className="text-[16px] font-semibold text-[var(--text)]">
              Daftar Proyek Kec. {regionData.regionName}
            </h3>
            <div className="mt-4 space-y-2.5">
              {regionData.projects.map((proj) => (
                <Link
                  key={proj.id}
                  to={`/project/${proj.id}`}
                  className="flex flex-col gap-2.5 rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-3.5 transition-colors hover:bg-[var(--surface-2)] sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-medium text-[var(--text)]">
                      {proj.title}
                    </p>
                    <p className="font-mono-data mt-1 text-[12px] text-[var(--text-2)]">
                      {proj.category} • {formatRupiah(proj.budget_rp, true)} • Fisik{' '}
                      {proj.physical_progress_pct}%
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                    <StatusBadge status={proj.computed_status} />
                    <ArrowRight className="h-4 w-4 text-[var(--text-3)]" />
                  </div>
                </Link>
              ))}
              {regionData.projects.length === 0 && (
                <p className="text-[12.5px] text-[var(--text-3)]">
                  Belum ada proyek pada wilayah ini.
                </p>
              )}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
