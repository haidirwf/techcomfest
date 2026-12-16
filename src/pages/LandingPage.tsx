import {
  ArrowRight,
  Camera,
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
    const totalAbsorbed = projects.reduce(
      (acc, p) => acc + (p.budget_rp * p.budget_absorbed_pct) / 100,
      0
    );
    const anomalyCount = projects.filter((p) => p.computed_status === 'anomaly').length;

    return {
      totalProjects,
      totalAbsorbed,
      anomalyCount,
      totalRegions: regions.length,
      totalAudits: audits.length,
    };
  }, [projects, regions, audits]);

  return (
    <main className="animate-fade-in-up mx-auto max-w-[1120px] px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
      {/* Centered Editorial Hero */}
      <section className="mx-auto max-w-3xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
          Kota Semarang • Sistem Akuntabilitas Infrastruktur
        </p>

        <h1 className="mt-3 text-[34px] font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--text)] sm:text-[48px]">
          Awasi Anggaran &amp; Progres Infrastruktur Secara Transparan
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-[var(--text-2)] sm:text-[16px]">
          Pemetaan proyek pembangunan berbasis GIS dengan deteksi anomali otomatis dan verifikasi
          foto lapangan oleh warga.
        </p>

        <div className="mt-7 flex justify-center">
          <Link to="/peta" className="btn btn-primary btn-lg">
            <span>Mulai Pantau Sekarang</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Clean Inline Telemetry Strip */}
        <div className="mt-10 grid grid-cols-2 divide-x divide-[var(--divider)] rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] py-3.5 shadow-[var(--shadow-sm)] sm:grid-cols-4">
          <div className="px-4">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
              Proyek Aktif
            </span>
            <span className="font-mono-data mt-0.5 block text-[19px] font-semibold text-[var(--text)]">
              {loading ? '—' : <AnimatedNumber value={metrics.totalProjects} />}
            </span>
          </div>

          <div className="px-4">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
              Dana Terserap
            </span>
            <span className="font-mono-data mt-0.5 block text-[19px] font-semibold text-[var(--text)]">
              {loading ? (
                '—'
              ) : (
                <AnimatedNumber
                  value={metrics.totalAbsorbed}
                  formatter={(v) => formatRupiah(v, true)}
                />
              )}
            </span>
          </div>

          <div className="border-t border-[var(--divider)] px-4 pt-3 sm:border-t-0 sm:pt-0">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
              Anomali Terdeteksi
            </span>
            <span className="font-mono-data mt-0.5 block text-[19px] font-semibold text-[var(--red)]">
              {loading ? '—' : <AnimatedNumber value={metrics.anomalyCount} />}
            </span>
          </div>

          <div className="border-t border-[var(--divider)] px-4 pt-3 sm:border-t-0 sm:pt-0">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
              Citizen Audit
            </span>
            <span className="font-mono-data mt-0.5 block text-[19px] font-semibold text-[var(--text)]">
              {loading ? '—' : <AnimatedNumber value={metrics.totalAudits} />}
            </span>
          </div>
        </div>
      </section>

      {/* Product Showcase: Interactive Map & Anomaly Simulator */}
      <section className="mt-12 overflow-hidden rounded-[var(--r-lg)] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-pop)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--sunken)] px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--text-2)]">
            <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Simulasi Interaktif Deteksi Anomali</span>
          </div>
          <span className="text-[11.5px] text-[var(--text-3)]">
            Klik pin di peta atau geser slider untuk menguji ambang batas
          </span>
        </div>

        <div className="grid lg:grid-cols-12">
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

          <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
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
                    <h2 className="mt-1.5 truncate text-[15px] font-semibold text-[var(--text)]">
                      {activeSimProject.title}
                    </h2>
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
                      <span>Serapan Anggaran</span>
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
                      <span>Progres Fisik</span>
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

      {/* 3 Core Pillars */}
      <section className="mt-20 border-t border-[var(--border)] pt-14">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
              <MapPin className="h-4 w-4" />
              <span>01 • Pemetaan Spasial</span>
            </div>
            <h2 className="mt-2.5 text-[17px] font-semibold text-[var(--text)]">
              Peta Proyek &amp; Komparasi Wilayah
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-2)]">
              Telusuri sebaran proyek per kecamatan, kategori, dan tahun anggaran, lalu bandingkan
              efisiensi biaya per satuan antar wilayah secara berdampingan.
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--red)]">
              <ShieldAlert className="h-4 w-4" />
              <span>02 • Deteksi Anomali</span>
            </div>
            <h2 className="mt-2.5 text-[17px] font-semibold text-[var(--text)]">
              Kalkulasi Transparan Tiga Ambang
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-2)]">
              Menandai otomatis biaya satuan di atas <span className="font-mono-data">125%</span>{' '}
              rerata, selisih serapan terhadap fisik <span className="font-mono-data">&ge;20%</span>,
              dan mayoritas laporan warga yang tidak sesuai.
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--green)]">
              <Camera className="h-4 w-4" />
              <span>03 • Citizen Audit</span>
            </div>
            <h2 className="mt-2.5 text-[17px] font-semibold text-[var(--text)]">
              Verifikasi Bukti Foto Lapangan
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-2)]">
              Masyarakat dapat mengirim foto kondisi lapangan dan penilaian kesesuaian pekerjaan
              yang langsung memengaruhi status akuntabilitas proyek.
            </p>
          </div>
        </div>
      </section>

      {/* Minimal Closing Band */}
      <section className="mt-12 flex flex-col items-stretch justify-between gap-4 border-t border-[var(--border)] pt-8 sm:mt-16 sm:flex-row sm:items-center sm:pt-10">
        <div className="min-w-0">
          <h2 className="text-[19px] font-semibold tracking-[-0.015em] text-[var(--text)]">
            Mulai pantau proyek di sekitar Anda
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--text-2)]">
            Buka peta interaktif untuk memeriksa realisasi anggaran di {metrics.totalRegions}{' '}
            kecamatan Kota Semarang.
          </p>
        </div>
        <Link to="/peta" className="btn btn-primary btn-lg w-full shrink-0 justify-center sm:w-auto">
          <span>Buka RuangPantau</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}
