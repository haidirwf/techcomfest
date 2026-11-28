import { Filter, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip } from 'react-leaflet';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { ProjectPopupCard } from '../components/MapDrawer';
import { useData } from '../context/DataContext';
import { formatRupiah, getStatusMeta } from '../lib/anomaly';
import type { ProjectCategory, ProjectStatus } from '../types';

export function DashboardPage() {
  const { projects, regions, loading } = useData();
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
    <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden bg-[#171721]">
      {/* Top Floating KPI & Filter Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-3 z-[800] mx-auto max-w-[1440px] px-3 sm:px-5">
        <div className="animate-fade-in-up pointer-events-auto flex flex-col gap-3 rounded-[12px] border border-[#e2e3ed]/12 bg-[#1e1e2a]/95 p-3.5 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
          {/* KPI Summary */}
          <div className="grid grid-cols-3 gap-3 lg:flex lg:items-center lg:gap-6">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-[#c3c3cc]">
                Proyek Aktif
              </span>
              <p className="font-mono-data text-lg font-medium text-[#ededf3]">
                <AnimatedNumber value={kpi.totalProjects} />
              </p>
            </div>
            <div className="border-l border-[#e2e3ed]/12 pl-3 lg:pl-6">
              <span className="text-[11px] uppercase tracking-wider text-[#c3c3cc]">
                Anggaran Terserap
              </span>
              <p className="font-mono-data text-lg font-medium text-[#ededf3]">
                <AnimatedNumber
                  value={kpi.totalAbsorbedRp}
                  formatter={(v) => formatRupiah(v, true)}
                />
              </p>
            </div>
            <div className="border-l border-[#e2e3ed]/12 pl-3 lg:pl-6">
              <span className="text-[11px] uppercase tracking-wider text-[#c3c3cc]">
                Status Anomali
              </span>
              <p className="font-mono-data text-lg font-medium text-rose-400">
                <AnimatedNumber value={kpi.anomalyCount} />
              </p>
            </div>
          </div>

          {/* Filter & Search Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-52 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#c3c3cc]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari proyek / kontraktor..."
                className="w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] py-1.5 pl-8 pr-3 text-xs text-[#ededf3] placeholder-[#c3c3cc]/70 focus:border-[#5266eb] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#c3c3cc]">
              <Filter className="hidden h-3.5 w-3.5 sm:inline" />
            </div>

            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              aria-label="Filter Kecamatan"
              className="rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-3 py-1.5 text-xs text-[#ededf3] focus:border-[#5266eb] focus:outline-none"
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
              className="rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-3 py-1.5 text-xs text-[#ededf3] focus:border-[#5266eb] focus:outline-none"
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
              className="rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-3 py-1.5 text-xs text-[#ededf3] focus:border-[#5266eb] focus:outline-none"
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
              className="rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-3 py-1.5 text-xs text-[#ededf3] focus:border-[#5266eb] focus:outline-none"
            >
              <option value="all">Semua Tahun</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>
                  TA {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Map Legend */}
      <div className="pointer-events-auto absolute bottom-4 left-4 z-[800] hidden rounded-[12px] border border-[#e2e3ed]/12 bg-[#1e1e2a]/95 px-4 py-3 backdrop-blur-md sm:block">
        <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-[#c3c3cc]">
          Legenda Status Proyek
        </p>
        <div className="flex flex-col gap-1.5 text-xs text-[#ededf3]">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#22c55e]" />
            <span>Berjalan Sesuai Jadwal / Selesai</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#eab308]" />
            <span>Terlambat (Overdue)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#ef4444]" />
            <span>Terdeteksi Anomali (Perlu Audit)</span>
          </div>
        </div>
      </div>

      {/* Full-Screen Leaflet Map */}
      {loading ? (
        <div className="flex h-full w-full items-center justify-center text-sm text-[#c3c3cc]">
          Memuat data spasial Kota Semarang...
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
                  color: isSelected ? '#ffffff' : meta.color,
                  weight: isSelected ? 2.5 : 1.5,
                  fillColor: meta.color,
                  fillOpacity: 0.85,
                }}
                eventHandlers={{
                  click: () => setSelectedId(project.id),
                }}
              >
                <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                  <div className="min-w-[180px] space-y-1 p-1 text-xs">
                    <div className="font-medium text-[#ededf3]">{project.title}</div>
                    <div className="font-mono-data text-[11px] text-[#c3c3cc]">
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
