import { ArrowRight, Filter, List, Map as MapIcon, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { ProjectPopupCard } from '../components/MapDrawer';
import { StatusBadge } from '../components/StatusBadge';
import { useData } from '../context/DataContext';
import { formatRupiah, getStatusMeta } from '../lib/anomaly';
import type { ProjectCategory, ProjectStatus } from '../types';

export function DashboardPage() {
  const { projects, regions, loading } = useData();
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<ProjectCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');

  const years = useMemo(() => {
    const set = new Set(projects.map((p) => p.fiscal_year));
    return Array.from(set).sort((a, b) => b - a);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (regionFilter !== 'all' && p.region_id !== regionFilter) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (statusFilter !== 'all') {
        if (statusFilter === 'on_track') {
          if (p.computed_status !== 'on_track' && p.computed_status !== 'completed') {
            return false;
          }
        } else if (p.computed_status !== statusFilter) {
          return false;
        }
      }
      if (yearFilter !== 'all' && String(p.fiscal_year) !== yearFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          p.title.toLowerCase().includes(q) ||
          p.contractor.toLowerCase().includes(q) ||
          p.region_name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [projects, regionFilter, categoryFilter, statusFilter, yearFilter, searchQuery]);

  const kpi = useMemo(() => {
    const totalProjects = filteredProjects.length;
    const totalAbsorbedRp = filteredProjects.reduce(
      (acc, p) => acc + (p.budget_rp * p.budget_absorbed_pct) / 100,
      0
    );
    const anomalyCount = filteredProjects.filter((p) => p.computed_status === 'anomaly').length;
    return { totalProjects, totalAbsorbedRp, anomalyCount };
  }, [filteredProjects]);

  return (
    <div className="relative h-[calc(100vh-3rem)] w-full overflow-hidden bg-[var(--bg)]">
      {/* Top Floating KPI & Filter Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-3 z-[800] mx-auto max-w-[1440px] px-4 sm:px-6">
        <div className="animate-fade-in-up pointer-events-auto flex flex-col gap-3 rounded-[var(--r)] border border-[var(--border)] bg-[var(--surface)]/95 p-3.5 shadow-[var(--shadow-pop)] backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
          {/* KPI Summary */}
          <div className="grid grid-cols-3 gap-3 lg:flex lg:items-center lg:gap-6">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Proyek Aktif
              </span>
              <p className="font-mono-data text-[19px] font-semibold text-[var(--text)]">
                <AnimatedNumber value={kpi.totalProjects} />
              </p>
            </div>
            <div className="border-l border-[var(--divider)] pl-3 lg:pl-6">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Anggaran Terserap
              </span>
              <p className="font-mono-data text-[19px] font-semibold text-[var(--text)]">
                <AnimatedNumber
                  value={kpi.totalAbsorbedRp}
                  formatter={(v) => formatRupiah(v, true)}
                />
              </p>
            </div>
            <div className="border-l border-[var(--divider)] pl-3 lg:pl-6">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Status Anomali
              </span>
              <p className="font-mono-data text-[19px] font-semibold text-[var(--red)]">
                <AnimatedNumber value={kpi.anomalyCount} />
              </p>
            </div>
          </div>

          {/* Filter & Search Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-52 sm:flex-none">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-3)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari proyek / kontraktor..."
                className="h-[30px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] pl-8 pr-3 text-[12.5px] text-[var(--text)] placeholder-[var(--text-4)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[var(--text-3)]">
              <Filter className="hidden h-3.5 w-3.5 sm:inline" />
            </div>

            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              aria-label="Filter Kecamatan"
              className="h-[30px] rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-2.5 text-[12.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">Semua Kecamatan</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  Kec. {r.name}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as ProjectCategory | 'all')}
              aria-label="Filter Kategori"
              className="h-[30px] rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-2.5 text-[12.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">Semua Kategori</option>
              <option value="Jalan">Jalan</option>
              <option value="Jembatan">Jembatan</option>
              <option value="Drainase">Drainase</option>
              <option value="Fasum">Fasum</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | 'all')}
              aria-label="Filter Status"
              className="h-[30px] rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-2.5 text-[12.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="on_track">Hijau — Normal / Selesai</option>
              <option value="overdue">Kuning — Terlambat</option>
              <option value="anomaly">Merah — Anomali</option>
            </select>

            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              aria-label="Filter Tahun Anggaran"
              className="h-[30px] rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-2.5 text-[12.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">Semua Tahun</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>
                  TA {y}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex h-[24px] items-center gap-1.5 rounded-[var(--r-xs)] px-2.5 text-[12px] font-medium transition-colors ${
                  viewMode === 'map'
                    ? 'bg-[var(--surface)] text-[var(--text)] shadow-[var(--shadow-sm)]'
                    : 'text-[var(--text-3)] hover:text-[var(--text)]'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                <span>Peta</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex h-[24px] items-center gap-1.5 rounded-[var(--r-xs)] px-2.5 text-[12px] font-medium transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[var(--surface)] text-[var(--text)] shadow-[var(--shadow-sm)]'
                    : 'text-[var(--text-3)] hover:text-[var(--text)]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Daftar</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Map Legend */}
      {viewMode === 'map' && (
        <div className="pointer-events-auto absolute bottom-4 left-4 z-[800] hidden rounded-[var(--r)] border border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3 shadow-[var(--shadow-pop)] backdrop-blur-md sm:block">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
            Legenda Status Proyek
          </p>
          <div className="flex flex-col gap-1.5 text-[12.5px] text-[var(--text)]">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-[var(--r-full)] bg-[var(--green)]" />
              <span>Berjalan Sesuai Jadwal / Selesai</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-[var(--r-full)] bg-[var(--amber)]" />
              <span>Terlambat (Overdue)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-[var(--r-full)] bg-[var(--red)]" />
              <span>Terdeteksi Anomali (Perlu Audit)</span>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Leaflet Map or List View */}
      {loading ? (
        <div className="flex h-full w-full items-center justify-center text-[13.5px] text-[var(--text-2)]">
          Memuat data spasial Kota Semarang...
        </div>
      ) : viewMode === 'list' ? (
        <div className="h-full overflow-y-auto px-4 pb-8 pt-36 sm:px-6 lg:pt-24">
          <div className="mx-auto max-w-[1440px]">
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--sunken)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                      <th className="px-4 py-3">Proyek</th>
                      <th className="px-4 py-3">Kecamatan</th>
                      <th className="px-4 py-3">Nilai Kontrak</th>
                      <th className="px-4 py-3">Serapan / Fisik</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--divider)]">
                    {filteredProjects.map((project) => (
                      <tr key={project.id} className="transition-colors hover:bg-[var(--surface-2)]">
                        <td className="px-4 py-3">
                          <Link
                            to={`/project/${project.id}`}
                            className="font-medium text-[var(--text)] hover:text-[var(--accent)]"
                          >
                            {project.title}
                          </Link>
                          <p className="font-mono-data text-[11.5px] text-[var(--text-3)]">
                            {project.id} • {project.category} • TA {project.fiscal_year}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-[12.5px] text-[var(--text-2)]">
                          Kec. {project.region_name}
                        </td>
                        <td className="font-mono-data px-4 py-3 text-[12.5px] font-medium text-[var(--text)]">
                          {formatRupiah(project.budget_rp, true)}
                        </td>
                        <td className="font-mono-data px-4 py-3 text-[12.5px] text-[var(--text)]">
                          {project.budget_absorbed_pct}% / {project.physical_progress_pct}%
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={project.computed_status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link to={`/project/${project.id}`} className="btn btn-secondary btn-sm">
                            <span>Buka</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                    {filteredProjects.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-[13px] text-[var(--text-3)]">
                          Tidak ada proyek yang sesuai dengan filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <MapContainer
          center={[-7.028, 110.425]}
          zoom={12}
          zoomControl={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {filteredProjects.map((project) => {
            const meta = getStatusMeta(project.computed_status);
            const isSelected = project.id === selectedId;
            return (
              <CircleMarker
                key={project.id}
                center={[project.lat, project.lng]}
                radius={isSelected ? 12 : project.computed_status === 'anomaly' ? 10 : 8}
                pathOptions={{
                  color: isSelected ? 'var(--text)' : meta.color,
                  weight: isSelected ? 2.5 : 1.5,
                  fillColor: meta.color,
                  fillOpacity: 0.85,
                }}
                eventHandlers={{
                  click: () => setSelectedId(project.id),
                }}
              >
                <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                  <div className="min-w-[180px] space-y-1 p-1 text-[12.5px]">
                    <div className="font-medium text-[var(--text)]">{project.title}</div>
                    <div className="font-mono-data text-[11px] text-[var(--text-2)]">
                      {formatRupiah(project.budget_rp, true)} • Fisik {project.physical_progress_pct}%
                    </div>
                  </div>
                </Tooltip>
                <Popup
                  minWidth={295}
                  maxWidth={350}
                  autoPanPaddingTopLeft={[20, 120]}
                  autoPanPaddingBottomRight={[20, 20]}
                  eventHandlers={{
                    remove: () => setSelectedId((curr) => (curr === project.id ? null : curr)),
                  }}
                >
                  <ProjectPopupCard project={project} />
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      )}
    </div>
  );
}
