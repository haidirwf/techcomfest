import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  MapPin,
  Share2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [comment, setComment] = useState('');
  const [verdict, setVerdict] = useState<AuditVerdict>('match');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyProjectLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };
  const [submitStage, setSubmitStage] = useState<'uploading' | 'saving' | null>(null);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const auditListRef = useRef<HTMLDivElement>(null);

  const submitting = submitStage !== null;

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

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

  const clearPhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setSubmitMessage({ type: 'err', text: 'Format foto harus JPG, PNG, atau WebP.' });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSubmitMessage({ type: 'err', text: 'Ukuran foto maksimal 5 MB.' });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSubmitMessage(null);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmitAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    if (!isAnonymous && !reporterName.trim()) {
      setSubmitMessage({
        type: 'err',
        text: 'Mohon isi nama pelapor atau centang "Kirim sebagai Anonim".',
      });
      return;
    }
    if (!comment.trim()) {
      setSubmitMessage({ type: 'err', text: 'Mohon isi catatan pengamatan lapangan.' });
      return;
    }

    setSubmitMessage(null);
    try {
      let photoUrl = '';
      if (photoFile) {
        setSubmitStage('uploading');
        photoUrl = await uploadAuditPhoto(photoFile);
      }

      setSubmitStage('saving');
      await addCitizenAudit({
        project_id: project.id,
        reporter_name: isAnonymous ? 'Anonim' : reporterName.trim(),
        photo_url: photoUrl,
        comment,
        verdict,
      });

      setReporterName('');
      setIsAnonymous(false);
      setComment('');
      setVerdict('match');
      clearPhoto();
      setSubmitMessage({
        type: 'ok',
        text: 'Laporan Citizen Audit berhasil dikirim dan dihitung ke dalam status proyek.',
      });
      auditListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (err) {
      setSubmitMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengirim laporan.',
      });
    } finally {
      setSubmitStage(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12 text-[13.5px] text-[var(--text-2)] sm:px-6">
        Memuat detail proyek...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 text-center sm:px-6">
        <p className="text-[16px] text-[var(--text)]">Proyek tidak ditemukan.</p>
        <Link to="/peta" className="btn btn-primary btn-md mt-4">
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Peta</span>
        </Link>
      </div>
    );
  }

  const statusMeta = getStatusMeta(project.computed_status);

  return (
    <main className="animate-fade-in-up mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/peta" className="btn btn-secondary btn-sm">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Peta Infrastruktur</span>
        </Link>
        <button
          type="button"
          onClick={handleCopyProjectLink}
          className="btn btn-secondary btn-sm"
        >
          {copiedLink ? (
            <Check className="h-3.5 w-3.5 text-[var(--green)]" />
          ) : (
            <Share2 className="h-3.5 w-3.5" />
          )}
          <span>{copiedLink ? 'Tautan Tersalin' : 'Salin Tautan'}</span>
        </button>
      </div>

      {/* Project Header */}
      <section className="card mt-5 p-6 sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-data rounded-[var(--r-xs)] border border-[var(--border)] bg-[var(--sunken)] px-2.5 py-0.5 text-[11.5px] text-[var(--text-2)]">
                {project.id}
              </span>
              <StatusBadge status={project.computed_status} />
              <span className="rounded-[var(--r-xs)] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-0.5 text-[11.5px] text-[var(--text-2)]">
                {project.category} • TA {project.fiscal_year}
              </span>
            </div>
            <h1 className="mt-3 text-[23px] font-semibold tracking-[-0.015em] text-[var(--text)] sm:text-[28px]">
              {project.title}
            </h1>
            <p className="mt-1.5 text-[13.5px] text-[var(--text-2)]">
              Kecamatan {project.region_name} • Sumber Dana: {project.funding_source}
            </p>
          </div>

          <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] px-5 py-4 text-left md:text-right">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
              Nilai Kontrak
            </span>
            <p className="font-mono-data mt-1 text-[19px] font-semibold text-[var(--text)]">
              {formatRupiah(project.budget_rp)}
            </p>
          </div>
        </div>

        {/* Anomaly Warning Banner */}
        {project.is_anomaly && (
          <div className="mt-6 rounded-[var(--r)] border border-[color-mix(in_srgb,var(--red)_35%,transparent)] bg-[color-mix(in_srgb,var(--red)_8%,transparent)] p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--red)]" />
              <div className="flex-1">
                <h2 className="text-[14.5px] font-semibold text-[var(--red)]">
                  Peringatan Anomali Otomatis — Memerlukan Verifikasi Audit
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {project.anomaly_triggers.map((trigger) => (
                    <div
                      key={trigger.type}
                      className="rounded-[var(--r)] border border-[color-mix(in_srgb,var(--red)_25%,transparent)] bg-[var(--surface)] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-semibold text-[var(--red)]">
                          {trigger.label}
                        </span>
                        <span className="font-mono-data text-[12px] font-medium text-[var(--text)]">
                          {trigger.metricValue} (Batas {trigger.thresholdValue})
                        </span>
                      </div>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-2)]">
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
          <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4">
            <div className="flex items-center gap-2 text-[12px] text-[var(--text-2)]">
              <Building2 className="h-3.5 w-3.5 text-[var(--text-3)]" />
              <span>Kontraktor Pelaksana</span>
            </div>
            <p className="mt-1.5 text-[13.5px] font-semibold text-[var(--text)]">
              {project.contractor}
            </p>
          </div>

          <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4">
            <div className="flex items-center gap-2 text-[12px] text-[var(--text-2)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--text-3)]" />
              <span>Volume &amp; Biaya Satuan</span>
            </div>
            <p className="font-mono-data mt-1.5 text-[13.5px] font-semibold text-[var(--text)]">
              {project.volume} {project.unit}
            </p>
            <p className="font-mono-data text-[12px] text-[var(--text-2)]">
              {formatRupiah(project.cost_per_unit, true)}/{project.unit}
            </p>
          </div>

          <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4">
            <div className="flex items-center gap-2 text-[12px] text-[var(--text-2)]">
              <Calendar className="h-3.5 w-3.5 text-[var(--text-3)]" />
              <span>Jadwal Pelaksanaan</span>
            </div>
            <p className="font-mono-data mt-1.5 text-[13.5px] font-semibold text-[var(--text)]">
              {project.start_date}
            </p>
            <p className="font-mono-data text-[12px] text-[var(--text-2)]">
              Target: {project.end_date}
            </p>
          </div>

          <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4">
            <div className="flex items-center gap-2 text-[12px] text-[var(--text-2)]">
              <Camera className="h-3.5 w-3.5 text-[var(--text-3)]" />
              <span>Kesesuaian Citizen Audit</span>
            </div>
            <p className="font-mono-data mt-1.5 text-[13.5px] font-semibold text-[var(--text)]">
              {project.audit_total > 0 ? `${project.audit_match_pct}% Sesuai` : 'Belum ada laporan'}
            </p>
            <p className="font-mono-data text-[12px] text-[var(--text-2)]">
              {project.audit_total} laporan warga
            </p>
          </div>
        </div>
      </section>

      {/* Realization Chart + Mini Map */}
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-[16px] font-semibold text-[var(--text)]">
            Grafik Realisasi: Serapan Anggaran vs Progres Fisik
          </h2>
          <p className="mt-1 text-[12.5px] text-[var(--text-2)]">
            Perbandingan persentase dana yang telah dicairkan terhadap capaian fisik lapangan
          </p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--divider)" />
                <XAxis type="number" domain={[0, 100]} stroke="var(--text-3)" fontSize={12} unit="%" />
                <YAxis type="category" dataKey="name" stroke="var(--text)" fontSize={12} width={125} />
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
                <Bar dataKey="nilai" fill="var(--accent)" radius={[0, 6, 6, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text)]">Lokasi Proyek (GIS)</h2>
              <p className="font-mono-data mt-1 text-[12px] text-[var(--text-2)]">
                Koordinat: {project.lat.toFixed(5)}, {project.lng.toFixed(5)}
              </p>
            </div>
          </div>
          <div className="mt-4 h-64 overflow-hidden rounded-[var(--r)] border border-[var(--border)]">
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
                  color: 'var(--text)',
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
      <section className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Submission Form */}
        <div className="card p-6 lg:col-span-5">
          <h2 className="text-[16px] font-semibold text-[var(--text)]">
            Kirim Laporan Citizen Audit
          </h2>
          <p className="mt-1 text-[12.5px] text-[var(--text-2)]">
            Unggah bukti foto kondisi lapangan terbaru untuk memverifikasi kesesuaian progres.
          </p>

          <form onSubmit={handleSubmitAudit} className="mt-5 space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="text-[12px] font-medium text-[var(--text-2)]">Nama Pelapor</label>
                <label className="flex cursor-pointer items-center gap-1.5 text-[12px] text-[var(--text-2)]">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-[var(--accent)]"
                  />
                  <span>Kirim sebagai Anonim</span>
                </label>
              </div>
              <input
                type="text"
                disabled={isAnonymous}
                value={isAnonymous ? '' : reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder={isAnonymous ? 'Dilaporkan sebagai Anonim' : 'Contoh: Andi Pratama'}
                className="h-[36px] w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 text-[13.5px] text-[var(--text)] placeholder-[var(--text-4)] focus:border-[var(--accent)] focus:outline-none disabled:opacity-50"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-2)]">
                Verifikasi Kondisi Lapangan
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setVerdict('match')}
                  className={`flex h-[36px] items-center justify-center gap-2 rounded-[var(--r-sm)] border px-3 text-[12.5px] font-medium transition-colors ${
                    verdict === 'match'
                      ? 'border-[color-mix(in_srgb,var(--green)_50%,transparent)] bg-[color-mix(in_srgb,var(--green)_12%,transparent)] text-[var(--green)]'
                      : 'border-[var(--border)] bg-[var(--sunken)] text-[var(--text-2)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Sesuai</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVerdict('mismatch')}
                  className={`flex h-[36px] items-center justify-center gap-2 rounded-[var(--r-sm)] border px-3 text-[12.5px] font-medium transition-colors ${
                    verdict === 'mismatch'
                      ? 'border-[color-mix(in_srgb,var(--red)_50%,transparent)] bg-[color-mix(in_srgb,var(--red)_12%,transparent)] text-[var(--red)]'
                      : 'border-[var(--border)] bg-[var(--sunken)] text-[var(--text-2)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <XCircle className="h-4 w-4" />
                  <span>Tidak Sesuai</span>
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-2)]">
                Unggah Foto Bukti (Opsional, JPG/PNG/WebP maks. 5 MB)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-[var(--r)] border border-dashed border-[var(--border-strong)] bg-[var(--sunken)] p-4 text-center transition-colors hover:border-[var(--accent)]">
                <Upload className="h-5 w-5 text-[var(--text-3)]" />
                <span className="mt-1.5 text-[12.5px] text-[var(--text)]">
                  {photoFile ? photoFile.name : 'Pilih foto dari perangkat'}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {photoPreview && (
                <div className="relative mt-2">
                  <img
                    src={photoPreview}
                    alt="Pratinjau bukti audit"
                    className="h-32 w-full rounded-[var(--r)] object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearPhoto}
                    aria-label="Hapus foto"
                    className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-[var(--r-full)] bg-black/75 px-2.5 py-1 text-[11px] text-white transition-colors hover:bg-[var(--red)]"
                  >
                    <X className="h-3 w-3" />
                    <span>Hapus</span>
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-2)]">
                Catatan Pengamatan Lapangan
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Jelaskan kondisi fisik pekerjaan yang Anda lihat di lokasi..."
                className="w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] p-3 text-[13.5px] text-[var(--text)] placeholder-[var(--text-4)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            {submitMessage && (
              <div
                className={`rounded-[var(--r-sm)] border px-3.5 py-2.5 text-[12.5px] ${
                  submitMessage.type === 'ok'
                    ? 'border-[color-mix(in_srgb,var(--green)_30%,transparent)] bg-[color-mix(in_srgb,var(--green)_10%,transparent)] text-[var(--green)]'
                    : 'border-[color-mix(in_srgb,var(--red)_30%,transparent)] bg-[color-mix(in_srgb,var(--red)_10%,transparent)] text-[var(--red)]'
                }`}
              >
                {submitMessage.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-lg w-full"
            >
              {submitStage === 'uploading'
                ? 'Mengunggah Foto...'
                : submitStage === 'saving'
                  ? 'Menyimpan Laporan...'
                  : 'Kirim Laporan Audit'}
            </button>
          </form>
        </div>

        {/* Audit History List */}
        <div ref={auditListRef} className="card p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text)]">
                Riwayat Laporan Warga
              </h2>
              <p className="mt-1 text-[12.5px] text-[var(--text-2)]">
                Total {projectAudits.length} laporan verifikasi lapangan
              </p>
            </div>
            {projectAudits.length > 0 && (
              <div className="rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--sunken)] px-3 py-1.5 text-[12px] text-[var(--text-2)]">
                Rasio Kesesuaian:{' '}
                <span className="font-mono-data font-semibold text-[var(--text)]">
                  {project.audit_match_pct}%
                </span>
              </div>
            )}
          </div>

          <div className="mt-5 space-y-3">
            {projectAudits.map((audit) => (
              <article
                key={audit.id}
                className="flex flex-col gap-4 rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-4 sm:flex-row"
              >
                {audit.photo_url ? (
                  <button
                    type="button"
                    onClick={() => setLightboxUrl(audit.photo_url)}
                    className="group relative h-28 w-full shrink-0 overflow-hidden rounded-[var(--r-sm)] sm:w-36"
                    title="Klik untuk memperbesar foto"
                  >
                    <img
                      src={audit.photo_url}
                      alt={`Bukti audit oleh ${audit.reporter_name}`}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </button>
                ) : (
                  <div className="flex h-28 w-full shrink-0 flex-col items-center justify-center gap-1 rounded-[var(--r-sm)] border border-dashed border-[var(--border-strong)] bg-[var(--surface)] text-[11px] text-[var(--text-3)] sm:w-36">
                    <Camera className="h-4 w-4" />
                    <span>Tanpa foto</span>
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-[var(--text)]">
                      {audit.reporter_name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-[var(--r-xs)] border px-2 py-0.5 text-[11.5px] font-medium ${
                        audit.verdict === 'match'
                          ? 'border-[color-mix(in_srgb,var(--green)_30%,transparent)] bg-[color-mix(in_srgb,var(--green)_12%,transparent)] text-[var(--green)]'
                          : 'border-[color-mix(in_srgb,var(--red)_30%,transparent)] bg-[color-mix(in_srgb,var(--red)_12%,transparent)] text-[var(--red)]'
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
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text)]">
                    {audit.comment}
                  </p>
                  <p className="font-mono-data mt-2 text-[11.5px] text-[var(--text-3)]">
                    {new Date(audit.created_at).toLocaleString('id-ID')}
                  </p>
                </div>
              </article>
            ))}

            {projectAudits.length === 0 && (
              <div className="rounded-[var(--r)] border border-[var(--border)] bg-[var(--sunken)] p-8 text-center text-[13.5px] text-[var(--text-2)]">
                Belum ada laporan Citizen Audit untuk proyek ini. Jadilah warga pertama yang
                memverifikasi!
              </div>
            )}
          </div>
        </div>
      </section>

      {lightboxUrl && (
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
              className="btn btn-secondary btn-sm absolute right-3 top-3 z-10 w-[28px] px-0"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightboxUrl}
              alt="Bukti foto Citizen Audit"
              className="max-h-[82vh] w-auto rounded-[var(--r)] object-contain"
            />
          </div>
        </div>
      )}
    </main>
  );
}
