import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  MapPin,
  Upload,
  XCircle,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { CircleMarker, MapContainer, TileLayer } from 'react-leaflet';
import { Link, useParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatusBadge } from '../components/StatusBadge';
import { useData } from '../context/DataContext';
import { formatRupiah, getStatusMeta } from '../lib/anomaly';
import { uploadAuditPhoto } from '../services/dataService';
import type { AuditVerdict } from '../types';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { projects, audits, addCitizenAudit, loading } = useData();

  const [reporterName, setReporterName] = useState('');
  const [comment, setComment] = useState('');
  const [verdict, setVerdict] = useState<AuditVerdict>('match');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const project = useMemo(() => projects.find((p) => p.id === id), [projects, id]);
  const projectAudits = useMemo(
    () =>
      audits
        .filter((a) => a.project_id === id)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    [audits, id]
  );

  const chartData = useMemo(() => {
    if (!project) return [];
    return [
      { name: 'Serapan Anggaran', nilai: project.budget_absorbed_pct },
      { name: 'Progres Fisik', nilai: project.physical_progress_pct },
    ];
  }, [project]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const url = URL.createObjectURL(file);
    setPhotoPreview(url);
  };

  const handleSubmitAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    if (!comment.trim()) {
      setSubmitMessage({ type: 'err', text: 'Mohon isi komentar pengamatan lapangan.' });
      return;
    }

    setSubmitting(true);
    setSubmitMessage(null);
    try {
      let photoUrl =
        'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80';
      if (photoFile) {
        photoUrl = await uploadAuditPhoto(photoFile);
      }

      await addCitizenAudit({
        project_id: project.id,
        reporter_name: reporterName.trim() || 'Anonim',
        photo_url: photoUrl,
        comment,
        verdict,
      });

      setReporterName('');
      setComment('');
      setVerdict('match');
      setPhotoFile(null);
      setPhotoPreview('');
      setSubmitMessage({
        type: 'ok',
        text: 'Laporan Citizen Audit berhasil dikirim dan dihitung ke dalam status proyek.',
      });
    } catch (err) {
      setSubmitMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengirim laporan.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12 text-sm text-[#c3c3cc]">
        Memuat detail proyek...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 text-center">
        <p className="text-base text-[#ededf3]">Proyek tidak ditemukan.</p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-[32px] bg-[#5266eb] px-5 py-2.5 text-sm text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Peta</span>
        </Link>
      </div>
    );
  }

  const statusMeta = getStatusMeta(project.computed_status);

  return (
    <main className="animate-fade-in-up mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-[40px] border border-[#e2e3ed]/20 px-4 py-1.5 text-xs text-[#ededf3] transition-colors hover:bg-[#272735]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Kembali ke Peta Infrastruktur</span>
      </Link>

      {/* Project Header */}
      <section className="mt-6 rounded-[12px] border border-[#e2e3ed]/10 bg-[#1e1e2a] p-6 sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-data rounded-[40px] bg-[#171721] px-3 py-1 text-xs text-[#c3c3cc]">
                {project.id}
              </span>
              <StatusBadge status={project.computed_status} />
              <span className="rounded-[40px] bg-[#272735] px-3 py-1 text-xs text-[#ededf3]">
                {project.category} • TA {project.fiscal_year}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-medium tracking-tight text-[#ededf3] sm:text-3xl">
              {project.title}
            </h1>
            <p className="mt-1.5 text-sm text-[#c3c3cc]">
              Kecamatan {project.region_name} • Sumber Dana: {project.funding_source}
            </p>
          </div>

          <div className="rounded-[12px] bg-[#171721] px-5 py-4 text-left md:text-right">
            <span className="text-xs text-[#c3c3cc]">Nilai Kontrak</span>
            <p className="font-mono-data mt-1 text-xl font-medium text-[#ededf3]">
              {formatRupiah(project.budget_rp)}
            </p>
          </div>
        </div>

        {/* Anomaly Warning Banner */}
        {project.is_anomaly && (
          <div className="mt-6 rounded-[12px] border border-rose-500/35 bg-rose-500/10 p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div className="flex-1">
                <h2 className="text-sm font-medium text-rose-300">
                  Peringatan Anomali Otomatis — Memerlukan Verifikasi Audit
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {project.anomaly_triggers.map((trigger) => (
                    <div
                      key={trigger.type}
                      className="rounded-[8px] border border-rose-500/20 bg-[#171721]/80 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-rose-400">
                          {trigger.label}
                        </span>
                        <span className="font-mono-data text-xs text-[#ededf3]">
                          {trigger.metricValue} (Batas {trigger.thresholdValue})
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#c3c3cc]">
                        {trigger.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Key Metadata Grid */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[12px] bg-[#171721] p-4">
            <div className="flex items-center gap-2 text-xs text-[#c3c3cc]">
              <Building2 className="h-3.5 w-3.5" />
              <span>Kontraktor Pelaksana</span>
            </div>
            <p className="mt-1.5 text-sm font-medium text-[#ededf3]">{project.contractor}</p>
          </div>

          <div className="rounded-[12px] bg-[#171721] p-4">
            <div className="flex items-center gap-2 text-xs text-[#c3c3cc]">
              <MapPin className="h-3.5 w-3.5" />
              <span>Volume & Biaya Satuan</span>
            </div>
            <p className="font-mono-data mt-1.5 text-sm font-medium text-[#ededf3]">
              {project.volume} {project.unit}
            </p>
            <p className="font-mono-data text-xs text-[#c3c3cc]">
              {formatRupiah(project.cost_per_unit, true)}/{project.unit}
            </p>
          </div>

          <div className="rounded-[12px] bg-[#171721] p-4">
            <div className="flex items-center gap-2 text-xs text-[#c3c3cc]">
              <Calendar className="h-3.5 w-3.5" />
              <span>Jadwal Pelaksanaan</span>
            </div>
            <p className="font-mono-data mt-1.5 text-sm font-medium text-[#ededf3]">
              {project.start_date}
            </p>
            <p className="font-mono-data text-xs text-[#c3c3cc]">Target: {project.end_date}</p>
          </div>

          <div className="rounded-[12px] bg-[#171721] p-4">
            <div className="flex items-center gap-2 text-xs text-[#c3c3cc]">
              <Camera className="h-3.5 w-3.5" />
              <span>Kesesuaian Citizen Audit</span>
            </div>
            <p className="font-mono-data mt-1.5 text-sm font-medium text-[#ededf3]">
              {project.audit_total > 0 ? `${project.audit_match_pct}% Sesuai` : 'Belum ada laporan'}
            </p>
            <p className="font-mono-data text-xs text-[#c3c3cc]">
              {project.audit_total} laporan warga
            </p>
          </div>
        </div>
      </section>

      {/* Realization Chart + Mini Map */}
      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-[12px] border border-[#e2e3ed]/10 bg-[#1e1e2a] p-6 sm:p-8">
          <h2 className="text-base font-medium text-[#ededf3]">
            Grafik Realisasi: Serapan Anggaran vs Progres Fisik
          </h2>
          <p className="mt-1 text-xs text-[#c3c3cc]">
            Perbandingan persentase dana yang telah dicairkan terhadap capaian fisik lapangan
          </p>
          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(226,227,237,0.08)" />
                <XAxis type="number" domain={[0, 100]} stroke="#c3c3cc" fontSize={12} unit="%" />
                <YAxis type="category" dataKey="name" stroke="#ededf3" fontSize={12} width={125} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171721',
                    borderColor: 'rgba(226,227,237,0.16)',
                    borderRadius: '12px',
                    color: '#ededf3',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="nilai" fill="#5266eb" radius={[0, 6, 6, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[12px] border border-[#e2e3ed]/10 bg-[#1e1e2a] p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-medium text-[#ededf3]">Lokasi Proyek (GIS)</h2>
              <p className="font-mono-data mt-1 text-xs text-[#c3c3cc]">
                Koordinat: {project.lat.toFixed(5)}, {project.lng.toFixed(5)}
              </p>
            </div>
          </div>
          <div className="mt-4 h-64 overflow-hidden rounded-[12px] border border-[#e2e3ed]/12">
            <MapContainer
              center={[project.lat, project.lng]}
              zoom={14}
              scrollWheelZoom={false}
              className="h-full w-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <CircleMarker
                center={[project.lat, project.lng]}
                radius={11}
                pathOptions={{
                  color: '#ffffff',
                  weight: 2,
                  fillColor: statusMeta.color,
                  fillOpacity: 0.9,
                }}
              />
            </MapContainer>
          </div>
        </div>
      </section>

      {/* Citizen Audit Module */}
      <section className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Submission Form */}
        <div className="rounded-[12px] border border-[#e2e3ed]/10 bg-[#1e1e2a] p-6 sm:p-8 lg:col-span-5">
          <h2 className="text-lg font-medium text-[#ededf3]">Kirim Laporan Citizen Audit</h2>
          <p className="mt-1 text-xs text-[#c3c3cc]">
            Unggah bukti foto kondisi lapangan terbaru untuk memverifikasi kesesuaian progres.
          </p>

          <form onSubmit={handleSubmitAudit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs text-[#c3c3cc]">
                Nama Pelapor (kosongkan untuk Anonim)
              </label>
              <input
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="Contoh: Andi Pratama atau Anonim"
                className="w-full rounded-[32px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2.5 text-sm text-[#ededf3] placeholder-[#c3c3cc]/60 focus:border-[#5266eb] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[#c3c3cc]">
                Verifikasi Kondisi Lapangan
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setVerdict('match')}
                  className={`flex items-center justify-center gap-2 rounded-[32px] border px-3 py-2.5 text-xs font-medium transition-colors ${
                    verdict === 'match'
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                      : 'border-[#e2e3ed]/14 bg-[#171721] text-[#c3c3cc] hover:bg-[#272735]'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Sesuai</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVerdict('mismatch')}
                  className={`flex items-center justify-center gap-2 rounded-[32px] border px-3 py-2.5 text-xs font-medium transition-colors ${
                    verdict === 'mismatch'
                      ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                      : 'border-[#e2e3ed]/14 bg-[#171721] text-[#c3c3cc] hover:bg-[#272735]'
                  }`}
                >
                  <XCircle className="h-4 w-4" />
                  <span>Tidak Sesuai</span>
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[#c3c3cc]">
                Unggah Foto Bukti (JPG/PNG)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-[12px] border border-dashed border-[#e2e3ed]/20 bg-[#171721] p-4 text-center transition-colors hover:border-[#5266eb]">
                <Upload className="h-5 w-5 text-[#c3c3cc]" />
                <span className="mt-1.5 text-xs text-[#ededf3]">
                  {photoFile ? photoFile.name : 'Pilih foto dari perangkat'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {photoPreview && (
                <img
                  src={photoPreview}
                  alt="Pratinjau bukti audit"
                  className="mt-2 h-32 w-full rounded-[8px] object-cover"
                />
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[#c3c3cc]">
                Catatan Pengamatan Lapangan
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Jelaskan kondisi fisik pekerjaan yang Anda lihat di lokasi..."
                className="w-full rounded-[12px] border border-[#e2e3ed]/16 bg-[#171721] px-4 py-2.5 text-sm text-[#ededf3] placeholder-[#c3c3cc]/60 focus:border-[#5266eb] focus:outline-none"
              />
            </div>

            {submitMessage && (
              <div
                className={`rounded-[8px] px-3.5 py-2.5 text-xs ${
                  submitMessage.type === 'ok'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-rose-500/15 text-rose-300'
                }`}
              >
                {submitMessage.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-[32px] bg-[#5266eb] px-6 py-3 text-sm font-normal text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? 'Mengirim Laporan...' : 'Kirim Laporan Audit'}
            </button>
          </form>
        </div>

        {/* Audit History List */}
        <div className="rounded-[12px] border border-[#e2e3ed]/10 bg-[#1e1e2a] p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-medium text-[#ededf3]">Riwayat Laporan Warga</h2>
              <p className="mt-1 text-xs text-[#c3c3cc]">
                Total {projectAudits.length} laporan verifikasi lapangan
              </p>
            </div>
            {projectAudits.length > 0 && (
              <div className="rounded-[40px] bg-[#171721] px-4 py-2 text-xs">
                Rasio Kesesuaian:{' '}
                <span className="font-mono-data font-medium text-[#ededf3]">
                  {project.audit_match_pct}%
                </span>
              </div>
            )}
          </div>

          <div className="mt-5 space-y-4">
            {projectAudits.map((audit) => (
              <article
                key={audit.id}
                className="flex flex-col gap-4 rounded-[12px] bg-[#171721] p-4 sm:flex-row"
              >
                <img
                  src={audit.photo_url}
                  alt={`Bukti audit oleh ${audit.reporter_name}`}
                  className="h-28 w-full shrink-0 rounded-[8px] object-cover sm:w-36"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[#ededf3]">
                      {audit.reporter_name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-[40px] px-2.5 py-0.5 text-xs ${
                        audit.verdict === 'match'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-rose-500/15 text-rose-400'
                      }`}
                    >
                      {audit.verdict === 'match' ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Sesuai</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3" />
                          <span>Tidak Sesuai</span>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#ededf3]/90">
                    {audit.comment}
                  </p>
                  <p className="font-mono-data mt-2 text-[11px] text-[#c3c3cc]">
                    {new Date(audit.created_at).toLocaleString('id-ID')}
                  </p>
                </div>
              </article>
            ))}

            {projectAudits.length === 0 && (
              <div className="rounded-[12px] bg-[#171721] p-8 text-center text-sm text-[#c3c3cc]">
                Belum ada laporan Citizen Audit untuk proyek ini. Jadilah warga pertama yang memverifikasi!
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
