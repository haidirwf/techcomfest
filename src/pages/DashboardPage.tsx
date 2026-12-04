import { ArrowRight, ChevronDown, List, Map as MapIcon, RotateCcw, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { ProjectPopupCard } from '../components/MapDrawer';
import { StatusBadge } from '../components/StatusBadge';
import { useData } from '../context/DataContext';
import { formatRupiah, getStatusMeta } from '../lib/anomaly';
import type { EnrichedProject, ProjectCategory, ProjectStatus } from '../types';

function MapFocusController({
  selected,
  projects,
}: {
  selected: EnrichedProject | undefined;
  projects: EnrichedProject[];
}) {
  const map = useMap();
  const hasFittedInitial = useRef(false);

  useEffect(() => {
    if (!hasFittedInitial.current && projects.length > 0) {
      hasFittedInitial.current = true;
      const bounds = projects.map((p) => [p.lat, p.lng] as [number, number]);
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13 });
    }
  }, [projects, map]);

  useEffect(() => {
    if (selected) {
      map.flyTo([selected.lat, selected.lng], Math.max(map.getZoom(), 14), {
        duration: 0.45,
      });
    }
  }, [selected, map]);

  return null;
}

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

  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    regionFilter !== 'all' ||
    categoryFilter !== 'all' ||
    statusFilter !== 'all' ||
    yearFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setRegionFilter('all');
    setCategoryFilter('all');
    setStatusFilter('all');
    setYearFilter('all');
  };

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

  const selectedProject = useMemo(
    () => filteredProjects.find((p) => p.id === selectedId),
    [filteredProjects, selectedId]
  );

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
    <div className="flex h-[calc(100vh-3rem)] w-full flex-col overflow-hidden bg-[var(--bg)]">
      {/* Row 1: Page Title, KPI Stat Group & View Switcher */}
      <div className="shrink-0 border-b border-[var(--divider)] bg-[var(--surface)] px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[19px] font-semibold leading-tight tracking-[-0.02em] text-[var(--text)]">
              Peta Infrastruktur
            </h1>
            <p className="mt-0.5 text-[12px] text-[var(--text-3)]">
              Sebaran proyek &amp; pemantauan realisasi anggaran Kota Semarang
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <div className="flex items-center gap-4 rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] px-4 py-2 sm:gap-6">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                  Proyek
                </span>
                <span className="font-mono-data text-[18px] font-semibold leading-snug text-[var(--text)]">
                  <AnimatedNumber value={kpi.totalProjects} />
                </span>
              </div>

              <span className="h-7 w-px bg-[var(--border)]" />

              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                  Terserap
                </span>
                <span className="font-mono-data text-[18px] font-semibold leading-snug text-[var(--text)]">
                  <AnimatedNumber
                    value={kpi.totalAbsorbedRp}
                    formatter={(v) => formatRupiah(v, true)}
                  />
                </span>
              </div>

              <span className="h-7 w-px bg-[var(--border)]" />

              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                  Anomali
                </span>
                <span className="font-mono-data text-[18px] font-semibold leading-snug text-[var(--red)]">
                  <AnimatedNumber value={kpi.anomalyCount} />
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {hasActiveFilter && (
                <button type="button" onClick={resetFilters} className="btn btn-ghost btn-sm">
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}

              <div className="inline-flex h-[30px] items-center rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] p-0.5">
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
      </div>

      {/* Row 2: Single-Baseline Filter Toolbar */}
      <div className="shrink-0 border-b border-[var(--border)] bg-[var(--bg)] px-4 py-2 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:max-w-[260px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-3)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari proyek, ID, kontraktor..."
              className="h-[30px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] pl-8 pr-3 text-[12.5px] text-[var(--text)] placeholder-[var(--text-4)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="relative">
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              aria-label="Filter Kecamatan"
              className="h-[30px] appearance-none rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] pl-2.5 pr-7 text-[12.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">Semua Kecamatan</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  Kec. {r.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-3)]" />
          </div>

          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as ProjectCategory | 'all')}
              aria-label="Filter Kategori"
              className="h-[30px] appearance-none rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] pl-2.5 pr-7 text-[12.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">Semua Kategori</option>
              <option value="Jalan">Jalan</option>
              <option value="Jembatan">Jembatan</option>
              <option value="Drainase">Drainase</option>
              <option value="Fasum">Fasum</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-3)]" />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | 'all')}
              aria-label="Filter Status"
              className="h-[30px] appearance-none rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] pl-2.5 pr-7 text-[12.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="on_track">Sesuai Jadwal / Selesai</option>
              <option value="overdue">Terlambat</option>
              <option value="anomaly">Terdeteksi Anomali</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-3)]" />
          </div>

          <div className="relative">
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              aria-label="Filter Tahun Anggaran"
              className="h-[30px] appearance-none rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] pl-2.5 pr-7 text-[12.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">Semua Tahun</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>
                  TA {y}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-3)]" />
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      {loading ? (
        <div className="flex flex-1 items-center justify-center text-[13.5px] text-[var(--text-2)]">
          Memuat data spasial Kota Semarang...
        </div>
      ) : viewMode === 'list' ? (
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          <div className="mx-auto max-w-[1440px]">
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--sunken)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                      <th className="px-4 py-2.5">Proyek</th>
                      <th className="px-4 py-2.5">Kecamatan</th>
                      <th className="px-4 py-2.5 text-right">Nilai Kontrak</th>
                      <th className="px-4 py-2.5 text-right">Serapan / Fisik</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5 text-right">Aksi</th>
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
                          <p className="font-mono-data mt-0.5 text-[11.5px] text-[var(--text-3)]">
                            {project.id} • {project.category} • TA {project.fiscal_year}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-[12.5px] text-[var(--text-2)]">
                          Kec. {project.region_name}
                        </td>
                        <td className="font-mono-data px-4 py-3 text-right text-[12.5px] font-medium text-[var(--text)]">
                          {formatRupiah(project.budget_rp, true)}
                        </td>
                        <td className="font-mono-data px-4 py-3 text-right text-[12.5px] text-[var(--text)]">
                          {project.budget_absorbed_pct}% / {project.physical_progress_pct}%
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={project.computed_status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link to={`/project/${project.id}`} className="btn btn-secondary btn-sm">
                            <span>Detail</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                    {filteredProjects.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-12 text-center text-[13px] text-[var(--text-3)]"
                        >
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
        <div className="flex min-h-0 flex-1">
          {/* Left Project Sidebar */}
          <aside className="hidden w-[340px] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)] lg:flex xl:w-[376px]">
            <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-side)] px-4 py-2.5 sm:px-6">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Daftar Proyek ({filteredProjects.length})
              </span>
              {selectedProject && (
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="text-[11.5px] font-medium text-[var(--accent)] hover:underline"
                >
                  Reset pilihan
                </button>
              )}
            </div>

            <div className="flex-1 divide-y divide-[var(--divider)] overflow-y-auto">
              {filteredProjects.map((project) => {
                const isSelected = project.id === selectedId;
                const statusMeta = getStatusMeta(project.computed_status);
                return (
                  <div
                    key={project.id}
                    onClick={() => setSelectedId(project.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(project.id);
                      }
                    }}
                    className={`cursor-pointer border-l-2 px-4 py-3.5 transition-colors sm:px-6 ${
                      isSelected
                        ? 'border-l-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-l-transparent hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-data text-[11px] text-[var(--text-3)]">
                        {project.id}
                      </span>
                      <StatusBadge status={project.computed_status} />
                    </div>

                    <h3 className="mt-1.5 line-clamp-2 text-[13.5px] font-semibold leading-snug text-[var(--text)]">
                      {project.title}
                    </h3>

                    <p className="mt-1 text-[12px] text-[var(--text-2)]">
                      Kec. {project.region_name} • {project.category} •{' '}
                      <span className="font-mono-data font-medium text-[var(--text)]">
                        {formatRupiah(project.budget_rp, true)}
                      </span>
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-3">
                      <div className="flex flex-1 items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-[var(--r-full)] bg-[var(--surface-3)]">
                          <div
                            className="h-full rounded-[var(--r-full)] transition-all duration-300"
                            style={{
                              width: `${Math.min(100, Math.max(0, project.physical_progress_pct))}%`,
                              backgroundColor: statusMeta.color,
                            }}
                          />
                        </div>
                        <span className="font-mono-data text-[11px] text-[var(--text-3)]">
                          {project.physical_progress_pct}%
                        </span>
                      </div>

                      <Link
                        to={`/project/${project.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-[var(--accent)] hover:underline"
                      >
                        <span>Detail</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}

              {filteredProjects.length === 0 && (
                <div className="p-8 text-center text-[13px] text-[var(--text-3)]">
                  Tidak ada proyek yang sesuai dengan filter.
                </div>
              )}
            </div>
          </aside>

          {/* Right Map Canvas */}
          <div className="relative min-w-0 flex-1">
            <MapContainer
              center={[-7.028, 110.425]}
              zoom={12}
              zoomControl={true}
              className="h-full w-full"
            >
              <MapFocusController selected={selectedProject} projects={filteredProjects} />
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
                      fillOpacity: 0.88,
                    }}
                    eventHandlers={{
                      click: () => setSelectedId(project.id),
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                      <div className="min-w-[180px] space-y-1 p-1 text-[12.5px]">
                        <div className="font-medium text-[var(--text)]">{project.title}</div>
                        <div className="font-mono-data text-[11px] text-[var(--text-2)]">
                          {formatRupiah(project.budget_rp, true)} • Fisik{' '}
                          {project.physical_progress_pct}%
                        </div>
                      </div>
                    </Tooltip>
                    <Popup
                      minWidth={295}
                      maxWidth={350}
                      autoPanPaddingTopLeft={[20, 20]}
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

            {/* Compact Map Legend */}
            <div className="pointer-events-auto absolute bottom-4 left-4 z-[800] hidden items-center gap-3.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)]/95 px-3 py-1.5 text-[11.5px] text-[var(--text-2)] shadow-[var(--shadow-sm)] backdrop-blur-md sm:flex">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-[var(--r-full)] bg-[var(--green)]" />
                <span>Sesuai Jadwal</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-[var(--r-full)] bg-[var(--amber)]" />
                <span>Terlambat</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-[var(--r-full)] bg-[var(--red)]" />
                <span>Anomali</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
