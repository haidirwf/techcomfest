import {
  CheckCircle2,
  ChevronDown,
  Edit3,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../components/StatusBadge';
import { useData } from '../context/DataContext';
import { formatRupiah } from '../lib/anomaly';
import { isSupabaseConfigured } from '../lib/supabase';
import { getAdminSession, signInAdmin, signOutAdmin } from '../services/dataService';
import type { EnrichedProject, Project, ProjectCategory } from '../types';

function CoordinatePicker({
  lat,
  lng,
  onPick,
}: {
  lat: number;
  lng: number;
  onPick: (lat: number, lng: number) => void;
}) {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    map.panTo([lat, lng]);
  }, [lat, lng, map]);

  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
    },
  });

  return (
    <CircleMarker
      center={[lat, lng]}
      radius={9}
      pathOptions={{
        color: 'var(--text)',
        weight: 2,
        fillColor: 'var(--accent)',
        fillOpacity: 0.9,
      }}
    />
  );
}

const EMPTY_FORM: Omit<Project, 'id'> = {
  region_id: 'reg-tembalang',
  title: '',
  category: 'Jalan',
  contractor: '',
  funding_source: 'APBD Kota Semarang',
  budget_rp: 2_500_000_000,
  volume: 1.5,
  unit: 'km',
  budget_absorbed_pct: 50,
  physical_progress_pct: 50,
  status: 'on_track',
  fiscal_year: 2026,
  start_date: '2026-04-01',
  end_date: '2026-12-20',
  lat: -7.0518,
  lng: 110.4402,
};

export function AdminPage() {
  const {
    regions,
    projects,
    audits,
    addProject,
    editProject,
    removeProject,
    removeCitizenAudit,
    resetDemo,
  } = useData();

  const [session, setSession] = useState<{ email: string } | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('admin@semarangkota.go.id');
  const [password, setPassword] = useState('siswa123');
  const [authError, setAuthError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Project, 'id'>>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [tableSearch, setTableSearch] = useState('');
  const [showAllAudits, setShowAllAudits] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.region_name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [projects, tableSearch]);

  useEffect(() => {
    getAdminSession()
      .then((s) => setSession(s))
      .finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    if (!modalOpen && !lightboxUrl) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [modalOpen, lightboxUrl]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const s = await signInAdmin(email, password);
      setSession(s);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Gagal masuk');
    }
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setSession(null);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setSaveError(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (project: EnrichedProject) => {
    setEditingId(project.id);
    setSaveError(null);
    setForm({
      region_id: project.region_id,
      title: project.title,
      category: project.category,
      contractor: project.contractor,
      funding_source: project.funding_source,
      budget_rp: project.budget_rp,
      volume: project.volume,
      unit: project.unit,
      budget_absorbed_pct: project.budget_absorbed_pct,
      physical_progress_pct: project.physical_progress_pct,
      status: project.status,
      fiscal_year: project.fiscal_year,
      start_date: project.start_date,
      end_date: project.end_date,
      lat: project.lat,
      lng: project.lng,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      if (editingId) {
        await editProject(editingId, form);
      } else {
        await addProject(form);
      }
      setModalOpen(false);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Gagal menyimpan proyek.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Hapus proyek "${title}"?`)) return;
    await removeProject(id);
  };

  const handleDeleteAudit = async (id: string, reporter: string) => {
    if (!window.confirm(`Hapus laporan warga oleh "${reporter}"?`)) return;
    await removeCitizenAudit(id);
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12 text-[13.5px] text-[var(--text-2)] sm:px-6">
        Memeriksa sesi admin...
      </div>
    );
  }

  if (!session) {
    return (
      <main className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-[440px] items-center px-4 py-12">
        <div className="card w-full p-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-[var(--r)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent)]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-[23px] font-semibold tracking-[-0.015em] text-[var(--text)]">
            Masuk Panel Admin
          </h1>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-2)]">
            {isSupabaseConfigured
              ? 'Gunakan akun admin Supabase Auth untuk mengelola data proyek infrastruktur.'
              : 'Mode Demo Lokal aktif: gunakan kredensial demo atau email apa saja (min. 6 karakter sandi).'}
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-2)]">
                Email Instansi
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-[36px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-2)]">
                Kata Sandi
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-[36px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            {authError && (
              <p className="rounded-[var(--r-sm)] border border-[color-mix(in_srgb,var(--red)_30%,transparent)] bg-[color-mix(in_srgb,var(--red)_10%,transparent)] px-3 py-2 text-[12px] text-[var(--red)]">
                {authError}
              </p>
            )}

            <button type="submit" className="btn btn-primary btn-lg w-full">
              Masuk ke Dashboard Admin
            </button>

            <button
              type="button"
              onClick={() => {
                setEmail('admin@semarangkota.go.id');
                setPassword('siswa123');
                setAuthError(null);
              }}
              className="btn btn-secondary btn-md w-full"
            >
              Isi Akun Demo
            </button>
          </form>
        </div>
      </main>
    );
  }

  const anomalyCount = projects.filter((p) => p.computed_status === 'anomaly').length;
  const onTrackCount = projects.filter(
    (p) => p.computed_status === 'on_track' || p.computed_status === 'completed'
  ).length;

  return (
    <main className="animate-fade-in-up mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
      {/* Admin Header */}
      <section className="card relative overflow-hidden p-5 sm:p-8">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at top right, var(--accent-soft), transparent 60%)',
          }}
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="inline-flex max-w-full items-center gap-2 text-[12px] font-medium text-[var(--green)]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="font-mono-data truncate">{session.email}</span>
            </div>
            <h1 className="mt-2 text-[23px] font-semibold tracking-[-0.015em] text-[var(--text)] sm:text-[28px]">
              Manajemen Proyek &amp; Moderasi Audit
            </h1>
            <p className="mt-1 text-[13.5px] text-[var(--text-2)]">
              Kelola data kontrak, perbarui progres fisik dan serapan kas, serta pantau laporan
              warga.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isSupabaseConfigured && (
              <button
                type="button"
                onClick={() => void resetDemo()}
                className="btn btn-secondary btn-md"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Data Demo</span>
              </button>
            )}
            <button type="button" onClick={openCreateModal} className="btn btn-primary btn-md">
              <Plus className="h-4 w-4" />
              <span>Tambah Proyek</span>
            </button>
            <button type="button" onClick={handleLogout} className="btn btn-ghost btn-md">
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </section>

      {/* Admin KPI Summary Strip */}
      <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card p-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
            Total Proyek
          </span>
          <p className="font-mono-data mt-1 text-[23px] font-semibold text-[var(--text)]">
            {projects.length}
          </p>
        </div>
        <div className="card p-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
            Normal / Selesai
          </span>
          <p className="font-mono-data mt-1 text-[23px] font-semibold text-[var(--green)]">
            {onTrackCount}
          </p>
        </div>
        <div className="card p-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
            Status Anomali
          </span>
          <p className="font-mono-data mt-1 text-[23px] font-semibold text-[var(--red)]">
            {anomalyCount}
          </p>
        </div>
        <div className="card p-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
            Laporan Warga
          </span>
          <p className="font-mono-data mt-1 text-[23px] font-semibold text-[var(--text)]">
            {audits.length}
          </p>
        </div>
      </section>

      {/* Projects Table */}
      <section className="card mt-6 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-[16px] font-semibold text-[var(--text)]">
            Daftar Proyek Infrastruktur ({filteredProjects.length})
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-3)]" />
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="Filter ID, judul, kecamatan..."
              className="h-[30px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] pl-8 pr-3 text-[12.5px] text-[var(--text)] placeholder-[var(--text-4)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[var(--border)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                <th className="pb-3 pr-4">Proyek</th>
                <th className="pb-3 pr-4">Wilayah</th>
                <th className="pb-3 pr-4">Anggaran</th>
                <th className="pb-3 pr-4">Serapan / Fisik</th>
                <th className="pb-3 pr-4">Status Otomatis</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--divider)]">
              {filteredProjects.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-[var(--surface-2)]">
                  <td className="py-3 pr-4">
                    <Link
                      to={`/project/${p.id}`}
                      className="font-medium text-[var(--text)] hover:text-[var(--accent)]"
                    >
                      {p.title}
                    </Link>
                    <p className="font-mono-data text-[12px] text-[var(--text-3)]">
                      {p.id} • {p.category}
                    </p>
                  </td>
                  <td className="py-3 pr-4 text-[12.5px] text-[var(--text-2)]">
                    Kec. {p.region_name}
                  </td>
                  <td className="font-mono-data py-3 pr-4 text-[12.5px] text-[var(--text)]">
                    {formatRupiah(p.budget_rp, true)}
                  </td>
                  <td className="font-mono-data py-3 pr-4 text-[12.5px] text-[var(--text)]">
                    {p.budget_absorbed_pct}% / {p.physical_progress_pct}%
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={p.computed_status} />
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="btn btn-secondary btn-sm w-[28px] px-0"
                        title="Edit proyek"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(p.id, p.title)}
                        className="btn btn-secondary btn-sm w-[28px] px-0 text-[var(--red)] hover:bg-[color-mix(in_srgb,var(--red)_10%,transparent)]"
                        title="Hapus proyek"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Citizen Audits Moderation List */}
      <section className="card mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold text-[var(--text)]">
            Moderasi Laporan Citizen Audit ({audits.length})
          </h2>
          {audits.length > 8 && (
            <button
              type="button"
              onClick={() => setShowAllAudits((v) => !v)}
              className="btn btn-secondary btn-sm"
            >
              {showAllAudits ? 'Tampilkan 8 Terbaru' : `Lihat Semua (${audits.length})`}
            </button>
          )}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(showAllAudits ? audits : audits.slice(0, 8)).map((audit) => {
            const proj = projects.find((pr) => pr.id === audit.project_id);
            return (
              <div
                key={audit.id}
                className="flex flex-col gap-3 rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-3.5 sm:flex-row sm:gap-3.5 sm:p-4"
              >
                {audit.photo_url ? (
                  <button
                    type="button"
                    onClick={() => setLightboxUrl(audit.photo_url)}
                    className="group relative h-36 w-full shrink-0 overflow-hidden rounded-[var(--r-sm)] sm:h-20 sm:w-24"
                    title="Klik untuk memperbesar foto"
                  >
                    <img
                      src={audit.photo_url}
                      alt="Foto audit"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </button>
                ) : (
                  <div className="flex h-20 w-full shrink-0 items-center justify-center rounded-[var(--r-sm)] border border-dashed border-[var(--border-strong)] bg-[var(--surface)] text-[11px] text-[var(--text-3)] sm:w-24">
                    Tanpa foto
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="truncate text-[12.5px] font-semibold text-[var(--text)]">
                      {audit.reporter_name}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-[var(--r-xs)] border px-2 py-0.5 text-[11px] font-medium ${
                          audit.verdict === 'match'
                            ? 'border-[color-mix(in_srgb,var(--green)_30%,transparent)] bg-[color-mix(in_srgb,var(--green)_12%,transparent)] text-[var(--green)]'
                            : 'border-[color-mix(in_srgb,var(--red)_30%,transparent)] bg-[color-mix(in_srgb,var(--red)_12%,transparent)] text-[var(--red)]'
                        }`}
                      >
                        {audit.verdict === 'match' ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3" />
                        )}
                        <span>{audit.verdict === 'match' ? 'Sesuai' : 'Tidak Sesuai'}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteAudit(audit.id, audit.reporter_name)}
                        aria-label={`Hapus laporan ${audit.reporter_name}`}
                        title="Hapus laporan"
                        className="btn btn-ghost btn-sm h-6 w-6 px-0 text-[var(--red)] hover:bg-[color-mix(in_srgb,var(--red)_10%,transparent)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <Link
                    to={`/project/${audit.project_id}`}
                    className="mt-1 block truncate text-[12px] font-medium text-[var(--accent)] hover:underline"
                  >
                    {proj?.title ?? audit.project_id}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-[12px] text-[var(--text-2)]">
                    {audit.comment}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Add / Edit Project Modal */}
      {modalOpen &&
        createPortal(
          <div
            className="animate-fade-in fixed inset-0 z-[1100] flex items-center justify-center p-4 backdrop-blur-sm"
            style={{ backgroundColor: 'var(--overlay)' }}
            onClick={() => setModalOpen(false)}
          >
          <div
            className="animate-modal-in flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[var(--r-lg)] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-pop)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--divider)] px-6 py-4">
              <h2 className="text-[18px] font-semibold text-[var(--text)]">
                {editingId ? 'Edit Data Proyek' : 'Tambah Proyek Infrastruktur'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
                className="btn btn-ghost h-8 w-8 shrink-0 p-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col">
              <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Judul Proyek
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Peningkatan Jalan Prof. Soedarto Segmen II"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="h-[36px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 text-[13.5px] text-[var(--text)] placeholder-[var(--text-4)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Kecamatan
                    </label>
                    <div className="relative">
                      <select
                        value={form.region_id}
                        onChange={(e) => {
                          const nextRegionId = e.target.value;
                          const reg = regions.find((r) => r.id === nextRegionId);
                          setForm((prev) => ({
                            ...prev,
                            region_id: nextRegionId,
                            ...(!editingId && reg
                              ? { lat: reg.center_lat, lng: reg.center_lng }
                              : {}),
                          }));
                        }}
                        className="h-[36px] w-full appearance-none rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] pl-3 pr-8 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                      >
                        {regions.map((r) => (
                          <option key={r.id} value={r.id}>
                            Kec. {r.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-3)]" />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Kategori
                    </label>
                    <div className="relative">
                      <select
                        value={form.category}
                        onChange={(e) =>
                          setForm({ ...form, category: e.target.value as ProjectCategory })
                        }
                        className="h-[36px] w-full appearance-none rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] pl-3 pr-8 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                      >
                        <option value="Jalan">Jalan</option>
                        <option value="Jembatan">Jembatan</option>
                        <option value="Drainase">Drainase</option>
                        <option value="Fasum">Fasum</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-3)]" />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Kontraktor Pelaksana
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: PT Karya Konstruksi"
                      value={form.contractor}
                      onChange={(e) => setForm({ ...form, contractor: e.target.value })}
                      className="h-[36px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 text-[13.5px] text-[var(--text)] placeholder-[var(--text-4)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Sumber Dana
                    </label>
                    <input
                      type="text"
                      required
                      value={form.funding_source}
                      onChange={(e) => setForm({ ...form, funding_source: e.target.value })}
                      className="h-[36px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Nilai Kontrak (Rp)
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={form.budget_rp}
                      onChange={(e) => setForm({ ...form, budget_rp: Number(e.target.value) })}
                      className="font-mono-data h-[36px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Tahun Anggaran
                    </label>
                    <input
                      type="number"
                      required
                      min={2020}
                      max={2035}
                      value={form.fiscal_year}
                      onChange={(e) => setForm({ ...form, fiscal_year: Number(e.target.value) })}
                      className="font-mono-data h-[36px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Volume
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      min={0.1}
                      value={form.volume}
                      onChange={(e) => setForm({ ...form, volume: Number(e.target.value) })}
                      className="font-mono-data h-[36px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Satuan (km, meter, paket)
                    </label>
                    <input
                      type="text"
                      required
                      value={form.unit}
                      onChange={(e) => setForm({ ...form, unit: e.target.value })}
                      className="h-[36px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Serapan Anggaran ({form.budget_absorbed_pct}%)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={form.budget_absorbed_pct}
                      onChange={(e) =>
                        setForm({ ...form, budget_absorbed_pct: Number(e.target.value) })
                      }
                      className="w-full accent-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Progres Fisik ({form.physical_progress_pct}%)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={form.physical_progress_pct}
                      onChange={(e) =>
                        setForm({ ...form, physical_progress_pct: Number(e.target.value) })
                      }
                      className="w-full accent-[var(--green)]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Tanggal Mulai
                    </label>
                    <input
                      type="date"
                      required
                      value={form.start_date}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                      className="font-mono-data h-[36px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-[var(--text-2)]">
                      Target Selesai
                    </label>
                    <input
                      type="date"
                      required
                      value={form.end_date}
                      onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                      className="font-mono-data h-[36px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 text-[13.5px] text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Interactive Coordinate Picker Map */}
                <div>
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-[12px] text-[var(--text-2)]">
                    <span>Klik peta untuk menentukan titik koordinat lokasi proyek</span>
                    <span className="font-mono-data font-medium text-[var(--text)]">
                      {form.lat}, {form.lng}
                    </span>
                  </div>
                  <div className="h-44 overflow-hidden rounded-[var(--r)] border border-[var(--border)]">
                    <MapContainer
                      center={[form.lat, form.lng]}
                      zoom={13}
                      className="h-full w-full"
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <CoordinatePicker
                        lat={form.lat}
                        lng={form.lng}
                        onPick={(lat, lng) => setForm((prev) => ({ ...prev, lat, lng }))}
                      />
                    </MapContainer>
                  </div>
                </div>

                {saveError && (
                  <p className="rounded-[var(--r-sm)] border border-[color-mix(in_srgb,var(--red)_30%,transparent)] bg-[color-mix(in_srgb,var(--red)_10%,transparent)] px-3 py-2 text-[12.5px] text-[var(--red)]">
                    {saveError}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 justify-end gap-2.5 border-t border-[var(--divider)] bg-[var(--sunken)] px-6 py-3.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-secondary btn-md"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary btn-md"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Proyek'}
                </button>
              </div>
            </form>
          </div>
        </div>,
          document.body
        )}

      {lightboxUrl &&
        createPortal(
          <div
            className="animate-fade-in fixed inset-0 z-[1200] flex items-center justify-center p-4 backdrop-blur-sm"
            style={{ backgroundColor: 'var(--overlay)' }}
            onClick={() => setLightboxUrl(null)}
          >
          <div
            className="animate-modal-in relative max-h-[88vh] max-w-3xl overflow-hidden rounded-[var(--r-lg)] border border-[var(--border-strong)] bg-[var(--surface)] p-2 shadow-[var(--shadow-pop)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              aria-label="Tutup foto"
              className="btn btn-secondary absolute right-3 top-3 z-10 h-8 w-8 shrink-0 p-0"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightboxUrl}
              alt="Bukti foto Citizen Audit"
              className="max-h-[82vh] w-auto rounded-[var(--r)] object-contain"
            />
          </div>
        </div>,
          document.body
        )}
    </main>
  );
}
