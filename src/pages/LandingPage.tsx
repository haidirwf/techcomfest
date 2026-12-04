import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  GitCompare,
  Layers,
  MapPin,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { ProgressPair } from '../components/ProgressPair';
import { StatusBadge } from '../components/StatusBadge';
import { useData } from '../context/DataContext';
import { evaluateProjectsWithAnomalies, formatRupiah, getStatusMeta } from '../lib/anomaly';
import type { CitizenAudit, EnrichedProject } from '../types';

function LandingMapFitter({ projects }: { projects: EnrichedProject[] }) {
  const map = useMap();
  const fitted = useRef(false);

  useEffect(() => {
    if (!fitted.current && projects.length > 0) {
      fitted.current = true;
      const bounds = projects.map((p) => [p.lat, p.lng] as [number, number]);
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
    }
  }, [projects, map]);

  return null;
}

export function LandingPage() {
  const { projects, regions, audits, loading } = useData();

  const [simProjectId, setSimProjectId] = useState<string>('');
  const [simAbsorbed, setSimAbsorbed] = useState<number>(85);
  const [simPhysical, setSimPhysical] = useState<number>(35);
  const [simMismatchCount, setSimMismatchCount] = useState<number>(0);

  useEffect(() => {
    if (!simProjectId && projects.length > 0) {
      const first = projects[0];
      setSimProjectId(first.id);
      setSimAbsorbed(first.budget_absorbed_pct);
      setSimPhysical(first.physical_progress_pct);
      setSimMismatchCount(
        first.audit_total - Math.round((first.audit_total * first.audit_match_pct) / 100)
      );
    }
  }, [projects, simProjectId]);

  const handleSelectSimProject = (id: string) => {
    const found = projects.find((p) => p.id === id);
    if (!found) return;
    setSimProjectId(found.id);
    setSimAbsorbed(found.budget_absorbed_pct);
    setSimPhysical(found.physical_progress_pct);
    const currentMismatch = audits.filter(
      (a) => a.project_id === found.id && a.verdict === 'mismatch'
    ).length;
    setSimMismatchCount(currentMismatch);
  };

  const simulatedProjects = useMemo(() => {
    if (!simProjectId || projects.length === 0) return projects;
    const patchedRaw = projects.map((p) =>
      p.id === simProjectId
        ? {
            ...p,
            budget_absorbed_pct: simAbsorbed,
            physical_progress_pct: simPhysical,
          }
        : p
    );
    const otherAudits = audits.filter((a) => a.project_id !== simProjectId);
    const simAudits: CitizenAudit[] = Array.from({ length: simMismatchCount }, (_, idx) => ({
      id: `SIM-AUD-${idx}`,
      project_id: simProjectId,
      reporter_name: 'Simulasi Warga',
      photo_url: '',
      comment: 'Simulasi laporan ketidaksesuaian lapangan',
      verdict: 'mismatch',
      created_at: new Date().toISOString(),
    }));
    return evaluateProjectsWithAnomalies(patchedRaw, regions, [...otherAudits, ...simAudits]);
  }, [projects, regions, audits, simProjectId, simAbsorbed, simPhysical, simMismatchCount]);

  const activeSimProject = useMemo(
    () => simulatedProjects.find((p) => p.id === simProjectId) ?? simulatedProjects[0],
    [simulatedProjects, simProjectId]
  );

  const metrics = useMemo(() => {
    const totalProjects = projects.length;
    const totalBudget = projects.reduce((acc, p) => acc + p.budget_rp, 0);
    const totalAbsorbed = projects.reduce(
      (acc, p) => acc + (p.budget_rp * p.budget_absorbed_pct) / 100,
      0
    );
    const anomalyProjects = projects.filter((p) => p.computed_status === 'anomaly');
    const onTrackCount = projects.filter(
      (p) => p.computed_status === 'on_track' || p.computed_status === 'completed'
    ).length;

    return {
      totalProjects,
      totalBudget,
      totalAbsorbed,
      anomalyCount: anomalyProjects.length,
      onTrackCount,
      totalRegions: regions.length,
      totalAudits: audits.length,
      featuredAnomalies: anomalyProjects.slice(0, 3),
    };
  }, [projects, regions, audits]);

  return (
    <main className="animate-fade-in-up mx-auto max-w-[1200px] space-y-16 px-4 py-10 sm:space-y-20 sm:px-6 sm:py-14">
      {/* Editorial Hero Section */}
      <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
            Kota Semarang • Pemantauan Infrastruktur Publik
          </p>

          <h1 className="mt-3 text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] text-[var(--text)] sm:text-[44px]">
            Awasi Anggaran &amp; Progres Infrastruktur Secara Transparan
          </h1>

          <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-[var(--text-2)] sm:text-[15.5px]">
            RuangPantau memetakan proyek pembangunan daerah berbasis GIS, membandingkan efisiensi
            anggaran antar kecamatan, mendeteksi anomali biaya maupun serapan secara otomatis, dan
            membuka verifikasi foto lapangan oleh warga.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link to="/peta" className="btn btn-primary btn-lg">
              <span>Mulai Pantau Sekarang</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <span className="font-mono-data text-[12px] text-[var(--text-3)]">
              {metrics.totalRegions} kecamatan • {metrics.totalProjects} proyek aktif
            </span>
          </div>
        </div>

        {/* Live Telemetry Ledger Card */}
        <div className="card overflow-hidden lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[var(--divider)] bg-[var(--sunken)] px-5 py-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
              Ringkasan Data Terpantau
            </span>
            <span className="font-mono-data text-[11.5px] font-medium text-[var(--text-2)]">
              TA 2025–2026
            </span>
          </div>

          <div className="grid grid-cols-2 divide-x divide-y divide-[var(--divider)]">
            <div className="p-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Total Proyek
              </span>
              <p className="font-mono-data mt-1.5 text-[24px] font-semibold tracking-tight text-[var(--text)]">
                {loading ? '—' : <AnimatedNumber value={metrics.totalProjects} />}
              </p>
              <span className="mt-1 block text-[11.5px] font-medium text-[var(--green)]">
                {metrics.onTrackCount} normal / selesai
              </span>
            </div>

            <div className="p-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Indikasi Anomali
              </span>
              <p className="font-mono-data mt-1.5 text-[24px] font-semibold tracking-tight text-[var(--red)]">
                {loading ? '—' : <AnimatedNumber value={metrics.anomalyCount} />}
              </p>
              <span className="mt-1 block text-[11.5px] text-[var(--text-3)]">
                perlu verifikasi audit
              </span>
            </div>

            <div className="p-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Dana Terserap
              </span>
              <p className="font-mono-data mt-1.5 text-[19px] font-semibold tracking-tight text-[var(--text)]">
                {loading ? (
                  '—'
                ) : (
                  <AnimatedNumber
                    value={metrics.totalAbsorbed}
                    formatter={(v) => formatRupiah(v, true)}
                  />
                )}
              </p>
              <span className="font-mono-data mt-1 block text-[11.5px] text-[var(--text-3)]">
                dari {formatRupiah(metrics.totalBudget, true)}
              </span>
            </div>

            <div className="p-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Citizen Audit
              </span>
              <p className="font-mono-data mt-1.5 text-[24px] font-semibold tracking-tight text-[var(--text)]">
                {loading ? '—' : <AnimatedNumber value={metrics.totalAudits} />}
              </p>
              <span className="mt-1 block text-[11.5px] text-[var(--text-3)]">
                laporan warga masuk
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Anomaly Simulation Instrument */}
      <section>
        <div className="mb-5">
          <h2 className="text-[21px] font-semibold tracking-[-0.015em] text-[var(--text)] sm:text-[23px]">
            Simulasi Deteksi Anomali Langsung
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--text-2)]">
            Pilih titik proyek di peta dan geser parameter di sebelah kanan untuk melihat bagaimana
            status proyek berubah secara otomatis.
          </p>
        </div>

        <div className="card grid overflow-hidden lg:grid-cols-12">
          <div className="h-[360px] border-b border-[var(--border)] sm:h-[420px] lg:col-span-7 lg:border-b-0 lg:border-r">
            {loading ? (
              <div className="flex h-full items-center justify-center text-[12.5px] text-[var(--text-2)]">
                Memuat peta...
              </div>
            ) : (
              <MapContainer
                center={[-7.028, 110.425]}
                zoom={12}
                scrollWheelZoom={false}
                className="h-full w-full"
              >
                <LandingMapFitter projects={simulatedProjects} />
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {simulatedProjects.map((project) => {
                  const meta = getStatusMeta(project.computed_status);
                  const isSelected = project.id === activeSimProject?.id;
                  return (
                    <CircleMarker
                      key={project.id}
                      center={[project.lat, project.lng]}
                      radius={isSelected ? 12 : 8}
                      pathOptions={{
                        color: isSelected ? 'var(--text)' : meta.color,
                        weight: isSelected ? 2.5 : 1.5,
                        fillColor: meta.color,
                        fillOpacity: 0.88,
                      }}
                      eventHandlers={{
                        click: () => handleSelectSimProject(project.id),
                      }}
                    >
                      <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                        <div className="space-y-0.5 text-[12px]">
                          <div className="font-medium text-[var(--text)]">{project.title}</div>
                          <div className="font-mono-data text-[11px] text-[var(--text-2)]">
                            {formatRupiah(project.budget_rp, true)} • Fisik{' '}
                            {project.physical_progress_pct}%
                          </div>
                        </div>
                      </Tooltip>
                    </CircleMarker>
                  );
                })}
              </MapContainer>
            )}
          </div>

          <div className="flex flex-col justify-between bg-[var(--surface)] p-5 sm:p-6 lg:col-span-5">
            {activeSimProject ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-data text-[11.5px] text-[var(--text-3)]">
                        {activeSimProject.id}
                      </span>
                      <StatusBadge status={activeSimProject.computed_status} />
                    </div>
                    <h3 className="mt-1.5 truncate text-[15px] font-semibold text-[var(--text)]">
                      {activeSimProject.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectSimProject(activeSimProject.id)}
                    title="Reset simulasi ke data asli"
                    className="btn btn-secondary btn-sm w-[28px] shrink-0 px-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                <ProgressPair
                  budgetPct={activeSimProject.budget_absorbed_pct}
                  physicalPct={activeSimProject.physical_progress_pct}
                />

                <div className="space-y-3 rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-3.5 text-[12.5px]">
                  <div>
                    <div className="mb-1 flex justify-between text-[var(--text-2)]">
                      <span>Simulasi Serapan Anggaran</span>
                      <span className="font-mono-data font-semibold text-[var(--text)]">
                        {simAbsorbed}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={simAbsorbed}
                      onChange={(e) => setSimAbsorbed(Number(e.target.value))}
                      className="w-full accent-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-[var(--text-2)]">
                      <span>Simulasi Progres Fisik</span>
                      <span className="font-mono-data font-semibold text-[var(--text)]">
                        {simPhysical}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={simPhysical}
                      onChange={(e) => setSimPhysical(Number(e.target.value))}
                      className="w-full accent-[var(--green)]"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[var(--text-2)]">Laporan Tidak Sesuai</span>
                    <div className="flex items-center gap-1.5">
                      {[0, 2, 3, 5].map((count) => (
                        <button
                          key={count}
                          type="button"
                          onClick={() => setSimMismatchCount(count)}
                          className={`font-mono-data h-[24px] rounded-[var(--r-xs)] px-2.5 text-[11px] font-medium transition-colors ${
                            simMismatchCount === count
                              ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                              : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]'
                          }`}
                        >
                          {count}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {activeSimProject.anomaly_triggers.length > 0 && (
                  <div className="space-y-1.5">
                    {activeSimProject.anomaly_triggers.map((t) => (
                      <div
                        key={t.type}
                        className="flex items-center justify-between rounded-[var(--r-sm)] border border-[color-mix(in_srgb,var(--red)_30%,transparent)] bg-[color-mix(in_srgb,var(--red)_10%,transparent)] px-3 py-1.5 text-[11.5px] font-medium text-[var(--red)]"
                      >
                        <span>{t.label}</span>
                        <span className="font-mono-data">{t.metricValue}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-[12.5px] text-[var(--text-2)]">
                Pilih titik proyek pada peta
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Core Capabilities (Clean Architectural Grid) */}
      <section>
        <div>
          <h2 className="text-[21px] font-semibold tracking-[-0.015em] text-[var(--text)] sm:text-[23px]">
            Instrumen Akuntabilitas Publik
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--text-2)]">
            Empat modul terintegrasi untuk pengawasan proyek infrastruktur berbasis data terbuka.
          </p>
        </div>

        <div className="card mt-5 grid divide-y divide-[var(--divider)] overflow-hidden sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
          <article className="p-5 sm:p-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] text-[var(--accent)]">
              <MapPin className="h-4.5 w-4.5" />
            </div>
            <h3 className="mt-4 text-[15px] font-semibold text-[var(--text)]">Peta Spasial GIS</h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-2)]">
              Sebaran titik proyek interaktif dengan kode warna status normal, terlambat, dan
              anomali serta filter kecamatan, kategori, dan tahun anggaran.
            </p>
          </article>

          <article className="p-5 sm:p-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] text-[var(--accent)]">
              <GitCompare className="h-4.5 w-4.5" />
            </div>
            <h3 className="mt-4 text-[15px] font-semibold text-[var(--text)]">
              Komparasi Wilayah
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-2)]">
              Bandingkan alokasi anggaran, rasio ketepatan waktu, biaya rata-rata per kilometer, dan
              jumlah anomali antar dua kecamatan secara berdampingan.
            </p>
          </article>

          <article className="p-5 sm:p-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] text-[var(--red)]">
              <AlertTriangle className="h-4.5 w-4.5" />
            </div>
            <h3 className="mt-4 text-[15px] font-semibold text-[var(--text)]">Deteksi Anomali</h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-2)]">
              Evaluasi otomatis atas indikasi mark-up biaya satuan (&gt;125% rerata), ketimpangan
              serapan vs fisik (&ge;20%), dan ketidaksesuaian laporan warga.
            </p>
          </article>

          <article className="p-5 sm:p-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] text-[var(--green)]">
              <Camera className="h-4.5 w-4.5" />
            </div>
            <h3 className="mt-4 text-[15px] font-semibold text-[var(--text)]">Citizen Audit</h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-2)]">
              Warga dapat mengunggah foto kondisi lapangan dan verifikasi kesesuaian pekerjaan yang
              langsung memengaruhi kalkulasi status proyek.
            </p>
          </article>
        </div>
      </section>

      {/* Transparent Anomaly Detection Rules */}
      <section className="card p-6 sm:p-8">
        <div>
          <h2 className="text-[19px] font-semibold text-[var(--text)]">
            Parameter Kalkulasi Anomali Transparan
          </h2>
          <p className="mt-1 text-[13px] text-[var(--text-2)]">
            Setiap status peringatan dihitung terbuka berdasarkan tiga ambang batas terukur:
          </p>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4">
            <span className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--red)]">
              01 • ANOMALI BIAYA
            </span>
            <p className="mt-2 text-[14.5px] font-semibold text-[var(--text)]">
              Biaya Satuan &gt; 125% Rerata
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-2)]">
              Menandai proyek dengan nilai kontrak per unit di atas 125% rata-rata proyek kategori
              dan satuan yang sama.
            </p>
          </div>

          <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4">
            <span className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--red)]">
              02 • ANOMALI SERAPAN
            </span>
            <p className="mt-2 text-[14.5px] font-semibold text-[var(--text)]">
              Serapan &minus; Progres Fisik &ge; 20%
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-2)]">
              Mendeteksi pencairan anggaran kas yang jauh mendahului realisasi fisik di lapangan.
            </p>
          </div>

          <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4">
            <span className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--red)]">
              03 • ANOMALI WARGA
            </span>
            <p className="mt-2 text-[14.5px] font-semibold text-[var(--text)]">
              &ge; 3 Laporan &amp; &gt; 60% Tidak Sesuai
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-2)]">
              Memicu status audit apabila mayoritas verifikasi lapangan warga menyatakan pekerjaan
              tidak sesuai klaim.
            </p>
          </div>
        </div>
      </section>

      {/* Live Anomaly Watchlist */}
      {metrics.featuredAnomalies.length > 0 && (
        <section>
          <div>
            <h2 className="text-[21px] font-semibold tracking-[-0.015em] text-[var(--text)] sm:text-[23px]">
              Sorotan Proyek Berstatus Anomali
            </h2>
            <p className="mt-1 text-[13.5px] text-[var(--text-2)]">
              Proyek aktif yang terdeteksi memiliki deviasi anggaran, progres, atau audit warga.
            </p>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {metrics.featuredAnomalies.map((project) => (
              <article key={project.id} className="card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-data text-[11.5px] text-[var(--text-3)]">
                      {project.id}
                    </span>
                    <StatusBadge status={project.computed_status} />
                  </div>
                  <h3 className="mt-2.5 text-[14.5px] font-semibold leading-snug text-[var(--text)]">
                    {project.title}
                  </h3>
                  <p className="mt-1 text-[12.5px] text-[var(--text-2)]">
                    Kec. {project.region_name} • {project.category}
                  </p>

                  <div className="mt-3 rounded-[var(--r-sm)] border border-[color-mix(in_srgb,var(--red)_30%,transparent)] bg-[color-mix(in_srgb,var(--red)_10%,transparent)] px-3 py-2 text-[11.5px] text-[var(--red)]">
                    <div className="flex items-center gap-1.5 font-medium">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      <span>{project.anomaly_triggers[0]?.label ?? 'Terdeteksi Anomali'}</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <ProgressPair
                      budgetPct={project.budget_absorbed_pct}
                      physicalPct={project.physical_progress_pct}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--divider)] pt-3">
                  <span className="font-mono-data text-[12.5px] font-medium text-[var(--text)]">
                    {formatRupiah(project.budget_rp, true)}
                  </span>
                  <span className="font-mono-data text-[11.5px] text-[var(--text-3)]">
                    {project.audit_total} audit warga
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Bottom CTA */}
      <section className="card relative overflow-hidden p-6 sm:p-10">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at right, var(--accent-soft), transparent 55%)',
          }}
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--green)]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Terbuka untuk Publik &amp; Pengawasan Partisipatif</span>
            </div>
            <h2 className="mt-2 text-[23px] font-semibold tracking-[-0.015em] text-[var(--text)]">
              Mulai Pantau Proyek di Sekitar Anda
            </h2>
            <p className="mt-1 max-w-xl text-[13.5px] text-[var(--text-2)]">
              Periksa realisasi anggaran proyek infrastruktur di Kota Semarang atau kirimkan bukti
              foto lapangan langsung dari lokasi.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/peta" className="btn btn-primary btn-lg">
              <Layers className="h-4 w-4" />
              <span>Buka RuangPantau</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
