import {
  CheckCircle2,
  Edit3,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { CircleMarker, MapContainer, TileLayer, useMapEvents } from 'react-leaflet';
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
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
    },
  });

  return (
    <CircleMarker
      center={[lat, lng]}
      radius={9}
      pathOptions={{ color: '#ffffff', weight: 2, fillColor: '#5266eb', fillOpacity: 0.9 }}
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
  const { regions, projects, audits, addProject, editProject, removeProject, resetDemo } =
    useData();

  const [session, setSession] = useState<{ email: string } | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('admin@semarangkota.go.id');
  const [password, setPassword] = useState('ruangpantau2027');
  const [authError, setAuthError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Project, 'id'>>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAdminSession()
      .then((s) => setSession(s))
      .finally(() => setAuthLoading(false));
  }, []);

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
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (project: EnrichedProject) => {
    setEditingId(project.id);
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
    try {
      if (editingId) {
        await editProject(editingId, form);
      } else {
        await addProject(form);
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Hapus proyek "${title}"?`)) return;
    await removeProject(id);
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12 text-sm text-[#c3c3cc]">
        Memeriksa sesi admin...
      </div>
    );
  }

  if (!session) {
    return (
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[440px] items-center px-4 py-12">
        <div className="w-full rounded-[12px] border border-[#e2e3ed]/12 bg-[#1e1e2a] p-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#272735] text-[#5266eb]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-2xl font-medium text-[#ededf3]">Masuk Panel Admin</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#c3c3cc]">
            {isSupabaseConfigured
              ? 'Gunakan akun admin Supabase Auth untuk mengelola data proyek infrastruktur.'
              : 'Mode Demo Lokal aktif: gunakan kredensial demo atau email apa saja (min. 6 karakter sandi).'}
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs text-[#c3c3cc]">Email Instansi</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2.5 text-sm text-[#ededf3] focus:border-[#5266eb] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[#c3c3cc]">Kata Sandi</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2.5 text-sm text-[#ededf3] focus:border-[#5266eb] focus:outline-none"
              />
            </div>

            {authError && (
              <p className="rounded-[8px] bg-rose-500/15 px-3 py-2 text-xs text-rose-300">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-[32px] bg-[#5266eb] px-6 py-3 text-sm font-normal text-white transition-opacity hover:opacity-90"
            >
              Masuk ke Dashboard Admin
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      {/* Admin Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="font-mono-data text-xs text-[#c3c3cc]">
            Masuk sebagai {session.email}
          </span>
          <h1 className="mt-1 text-2xl font-medium text-[#ededf3] sm:text-3xl">
            Manajemen Proyek & Moderasi Audit
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isSupabaseConfigured && (
            <button
              type="button"
              onClick={() => void resetDemo()}
              className="inline-flex items-center gap-2 rounded-[40px] border border-[#e2e3ed]/20 px-4 py-2 text-xs text-[#ededf3] hover:bg-[#272735]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Data Demo</span>
            </button>
          )}
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-[32px] bg-[#5266eb] px-5 py-2.5 text-sm text-white hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Proyek</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-[40px] bg-[#272735] px-4 py-2.5 text-xs text-[#c3c3cc] hover:text-[#ededf3]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Projects Table */}
      <section className="mt-8 rounded-[12px] border border-[#e2e3ed]/10 bg-[#1e1e2a] p-6">
        <h2 className="text-base font-medium text-[#ededf3]">
          Daftar Proyek Infrastruktur ({projects.length})
        </h2>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#e2e3ed]/12 text-xs uppercase tracking-wider text-[#c3c3cc]">
                <th className="pb-3 pr-4">Proyek</th>
                <th className="pb-3 pr-4">Wilayah</th>
                <th className="pb-3 pr-4">Anggaran</th>
                <th className="pb-3 pr-4">Serapan / Fisik</th>
                <th className="pb-3 pr-4">Status Otomatis</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e3ed]/8">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-[#171721]/50">
                  <td className="py-3.5 pr-4">
                    <Link
                      to={`/project/${p.id}`}
                      className="font-medium text-[#ededf3] hover:text-[#5266eb]"
                    >
                      {p.title}
                    </Link>
                    <p className="font-mono-data text-xs text-[#c3c3cc]">
                      {p.id} • {p.category}
                    </p>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#c3c3cc]">Kec. {p.region_name}</td>
                  <td className="font-mono-data py-3.5 pr-4 text-xs text-[#ededf3]">
                    {formatRupiah(p.budget_rp, true)}
                  </td>
                  <td className="font-mono-data py-3.5 pr-4 text-xs text-[#ededf3]">
                    {p.budget_absorbed_pct}% / {p.physical_progress_pct}%
                  </td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge status={p.computed_status} />
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="rounded-full bg-[#272735] p-2 text-[#ededf3] hover:bg-[#5266eb]"
                        title="Edit proyek"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(p.id, p.title)}
                        className="rounded-full bg-[#272735] p-2 text-rose-400 hover:bg-rose-500/20"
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
      <section className="mt-8 rounded-[12px] border border-[#e2e3ed]/10 bg-[#1e1e2a] p-6">
        <h2 className="text-base font-medium text-[#ededf3]">
          Laporan Citizen Audit Terbaru ({audits.length})
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {audits.slice(0, 8).map((audit) => {
            const proj = projects.find((pr) => pr.id === audit.project_id);
            return (
              <div
                key={audit.id}
                className="flex gap-3.5 rounded-[12px] bg-[#171721] p-4"
              >
                <img
                  src={audit.photo_url}
                  alt="Foto audit"
                  className="h-20 w-24 shrink-0 rounded-[8px] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-[#ededf3]">
                      {audit.reporter_name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-[40px] px-2 py-0.5 text-[11px] ${
                        audit.verdict === 'match'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-rose-500/15 text-rose-400'
                      }`}
                    >
                      {audit.verdict === 'match' ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <XCircle className="h-3 w-3" />
                      )}
                      <span>{audit.verdict === 'match' ? 'Sesuai' : 'Tidak Sesuai'}</span>
                    </span>
                  </div>
                  <Link
                    to={`/project/${audit.project_id}`}
                    className="mt-1 block truncate text-xs text-[#5266eb] hover:underline"
                  >
                    {proj?.title ?? audit.project_id}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-xs text-[#c3c3cc]">{audit.comment}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Add / Edit Project Modal */}
      {modalOpen && (
        <div className="animate-fade-in fixed inset-0 z-[1100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="animate-modal-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[12px] border border-[#e2e3ed]/16 bg-[#1e1e2a] p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-[#ededf3]">
                {editingId ? 'Edit Data Proyek' : 'Tambah Proyek Infrastruktur'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full bg-[#272735] p-1.5 text-[#c3c3cc] hover:text-[#ededf3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs text-[#c3c3cc]">Judul Proyek</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2 text-sm text-[#ededf3]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#c3c3cc]">Kecamatan</label>
                  <select
                    value={form.region_id}
                    onChange={(e) => setForm({ ...form, region_id: e.target.value })}
                    className="w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2 text-sm text-[#ededf3]"
                  >
                    {regions.map((r) => (
                      <option key={r.id} value={r.id}>
                        Kec. {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#c3c3cc]">Kategori</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as ProjectCategory })
                    }
                    className="w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2 text-sm text-[#ededf3]"
                  >
                    <option value="Jalan">Jalan</option>
                    <option value="Jembatan">Jembatan</option>
                    <option value="Drainase">Drainase</option>
                    <option value="Fasum">Fasum</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#c3c3cc]">Kontraktor</label>
                  <input
                    type="text"
                    required
                    value={form.contractor}
                    onChange={(e) => setForm({ ...form, contractor: e.target.value })}
                    className="w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2 text-sm text-[#ededf3]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#c3c3cc]">Nilai Kontrak (Rp)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.budget_rp}
                    onChange={(e) => setForm({ ...form, budget_rp: Number(e.target.value) })}
                    className="font-mono-data w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2 text-sm text-[#ededf3]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#c3c3cc]">Volume</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    min={0.1}
                    value={form.volume}
                    onChange={(e) => setForm({ ...form, volume: Number(e.target.value) })}
                    className="font-mono-data w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2 text-sm text-[#ededf3]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#c3c3cc]">Satuan (km, meter, paket)</label>
                  <input
                    type="text"
                    required
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2 text-sm text-[#ededf3]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#c3c3cc]">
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
                    className="w-full accent-[#5266eb]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#c3c3cc]">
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
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#c3c3cc]">Tanggal Mulai</label>
                  <input
                    type="date"
                    required
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    className="font-mono-data w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2 text-sm text-[#ededf3]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#c3c3cc]">Target Selesai</label>
                  <input
                    type="date"
                    required
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    className="font-mono-data w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2 text-sm text-[#ededf3]"
                  />
                </div>
              </div>

              {/* Interactive Coordinate Picker Map */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-[#c3c3cc]">
                  <span>Klik peta untuk menentukan titik koordinat lokasi proyek</span>
                  <span className="font-mono-data text-[#ededf3]">
                    {form.lat}, {form.lng}
                  </span>
                </div>
                <div className="h-44 overflow-hidden rounded-[12px] border border-[#e2e3ed]/14">
                  <MapContainer
                    center={[form.lat, form.lng]}
                    zoom={12}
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

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-[40px] border border-[#e2e3ed]/20 px-5 py-2.5 text-sm text-[#ededf3] hover:bg-[#272735]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-[32px] bg-[#5266eb] px-6 py-2.5 text-sm text-white hover:opacity-90 disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Proyek'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
