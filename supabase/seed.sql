-- RuangPantau Initial Seed Data (Semarang Infrastructure & Citizen Audits)
-- Jalankan file ini di Supabase SQL Editor setelah menjalankan supabase/schema.sql

-- 1. Regions (4 Kecamatan di Kota Semarang)
INSERT INTO regions (id, name, population, center_lat, center_lng) VALUES
  ('reg-tembalang', 'Tembalang', 194500, -7.0518, 110.4402),
  ('reg-banyumanik', 'Banyumanik', 145200, -7.0672, 110.4158),
  ('reg-pedurungan', 'Pedurungan', 196800, -7.0024, 110.4665),
  ('reg-semarang-barat', 'Semarang Barat', 158900, -6.9852, 110.3845)
ON CONFLICT (id) DO NOTHING;

-- 2. Projects (14 Proyek Infrastruktur)
INSERT INTO projects (
  id,
  region_id,
  title,
  category,
  contractor,
  funding_source,
  budget_rp,
  volume,
  unit,
  budget_absorbed_pct,
  physical_progress_pct,
  status,
  fiscal_year,
  start_date,
  end_date,
  lat,
  lng
) VALUES
  -- TEMBALANG
  ('PRJ-SMG-001', 'reg-tembalang', 'Peningkatan Jalan Prof. Soedarto Segmen I', 'Jalan', 'PT Karya Marga Utama', 'APBD Kota Semarang', 4800000000, 2.4, 'km', 72, 75, 'on_track', 2026, '2026-03-10', '2026-12-20', -7.0504, 110.4368),
  ('PRJ-SMG-002', 'reg-tembalang', 'Pengaspalan Jalan Lingkar Selatan Tembalang', 'Jalan', 'PT Nusantara Aspalindo', 'APBD Kota Semarang', 9600000000, 2.0, 'km', 68, 65, 'anomaly', 2026, '2026-04-01', '2026-12-15', -7.0612, 110.4491),
  ('PRJ-SMG-003', 'reg-tembalang', 'Normalisasi Drainase Kawasan Meteseh', 'Drainase', 'CV Tirta Jaya Konstruksi', 'DAK Infrastruktur', 2250000000, 1.5, 'km', 100, 100, 'completed', 2026, '2026-02-01', '2026-08-30', -7.0432, 110.4565),
  ('PRJ-SMG-004', 'reg-tembalang', 'Jembatan Penghubung Rowosari - Bulusan', 'Jembatan', 'PT Bangun Beton Persada', 'APBD Provinsi Jateng', 6400000000, 45, 'meter', 60, 58, 'overdue', 2026, '2026-02-15', '2026-10-15', -7.0585, 110.4612),

  -- BANYUMANIK
  ('PRJ-SMG-005', 'reg-banyumanik', 'Rehabilitasi Jalan Setiabudi - Srondol', 'Jalan', 'PT Graha Jalan Mandiri', 'APBD Kota Semarang', 3600000000, 1.8, 'km', 84, 82, 'on_track', 2026, '2026-04-12', '2026-12-28', -7.0642, 110.4125),
  ('PRJ-SMG-006', 'reg-banyumanik', 'Pembangunan Taman & Fasum Terpadu Gedawang', 'Fasum', 'CV Citra Ruang Hijau', 'APBD Kota Semarang', 1950000000, 1, 'paket', 88, 90, 'anomaly', 2026, '2026-03-01', '2026-12-10', -7.0785, 110.4224),
  ('PRJ-SMG-007', 'reg-banyumanik', 'Pembangunan Saluran U-Ditch Pudakpayung', 'Drainase', 'PT Bina Karya Sipil', 'APBD Kota Semarang', 2800000000, 2.0, 'km', 100, 100, 'completed', 2025, '2025-05-10', '2025-11-30', -7.0891, 110.4092),

  -- PEDURUNGAN
  ('PRJ-SMG-008', 'reg-pedurungan', 'Perbaikan Drainase Utama Tlogosari - Pedurungan', 'Drainase', 'PT Delta Konstruksi Jaya', 'APBD Kota Semarang', 5200000000, 3.2, 'km', 85, 35, 'anomaly', 2026, '2026-03-20', '2026-12-15', -6.9985, 110.4598),
  ('PRJ-SMG-009', 'reg-pedurungan', 'Betonisasi Jalan Majapahit Segmen Timur', 'Jalan', 'PT Adi Karya Beton', 'APBD Kota Semarang', 4200000000, 2.1, 'km', 70, 72, 'on_track', 2026, '2026-05-01', '2026-12-30', -7.0074, 110.4712),
  ('PRJ-SMG-010', 'reg-pedurungan', 'Revitalisasi Puskesmas Pembantu Penggaron', 'Fasum', 'CV Putra Mandiri', 'DAK Kesehatan', 1750000000, 1, 'paket', 64, 60, 'overdue', 2026, '2026-02-10', '2026-09-30', -7.0138, 110.4835),
  ('PRJ-SMG-011', 'reg-pedurungan', 'Jembatan Banjir Kanal Timur Segmen Palebon', 'Jembatan', 'PT Waskita Infrastruktur', 'APBN', 8900000000, 60, 'meter', 100, 100, 'completed', 2025, '2025-03-01', '2025-12-15', -6.9938, 110.4512),

  -- SEMARANG BARAT
  ('PRJ-SMG-012', 'reg-semarang-barat', 'Rehabilitasi Saluran Primer Kalibanteng', 'Drainase', 'PT Sinar Baja Konstruksi', 'APBD Kota Semarang', 4100000000, 2.5, 'km', 78, 45, 'anomaly', 2026, '2026-04-05', '2026-12-22', -6.9845, 110.3822),
  ('PRJ-SMG-013', 'reg-semarang-barat', 'Peningkatan Jalan Siliwangi - Krapyak', 'Jalan', 'PT Marga Sejahtera', 'APBD Kota Semarang', 3800000000, 2.0, 'km', 76, 78, 'on_track', 2026, '2026-04-15', '2026-12-20', -6.9868, 110.3694),
  ('PRJ-SMG-014', 'reg-semarang-barat', 'Pembangunan Pasar Rakyat Manyaran', 'Fasum', 'PT Karya Niaga Nusantara', 'APBD Kota Semarang', 5400000000, 1, 'paket', 100, 100, 'completed', 2025, '2025-02-20', '2025-11-20', -6.9952, 110.3881)
ON CONFLICT (id) DO NOTHING;

-- 3. Citizen Audits (9 Laporan Warga Awal)
INSERT INTO citizen_audits (
  id,
  project_id,
  reporter_name,
  photo_url,
  comment,
  verdict,
  created_at
) VALUES
  ('AUD-001', 'PRJ-SMG-006', 'Budi Santoso', 'https://images.unsplash.com/photo-1590496793929-36417d3117de?auto=format&fit=crop&w=800&q=80', 'Lahan masih berupa tanah kosong dan galian belum dirapikan, jauh dari klaim progres 90%.', 'mismatch', '2026-11-20T09:15:00Z'),
  ('AUD-002', 'PRJ-SMG-006', 'Anonim', 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80', 'Tidak ada aktivitas pekerja di lokasi selama dua minggu terakhir. Material paving menumpuk di pinggir jalan.', 'mismatch', '2026-11-21T14:30:00Z'),
  ('AUD-003', 'PRJ-SMG-006', 'Rina Wijaya', 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80', 'Fasilitas lampu taman dan bangku belum terpasang sama sekali.', 'mismatch', '2026-11-23T11:00:00Z'),
  ('AUD-004', 'PRJ-SMG-006', 'Hendra Kusuma', 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80', 'Pagar keliling sudah mulai terpasang di sisi utara.', 'match', '2026-11-24T16:45:00Z'),
  ('AUD-005', 'PRJ-SMG-006', 'Anonim', 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80', 'Kondisi fisik di lapangan maksimal baru 40%, tidak sesuai laporan sistem.', 'mismatch', '2026-11-26T08:20:00Z'),
  ('AUD-006', 'PRJ-SMG-008', 'Agus Pratama', 'https://images.unsplash.com/photo-1590496793929-36417d3117de?auto=format&fit=crop&w=800&q=80', 'Galian saluran baru selesai separuh jalan Tlogosari, masih sering tergenang saat hujan.', 'mismatch', '2026-11-22T10:10:00Z'),
  ('AUD-007', 'PRJ-SMG-008', 'Siti Aminah', 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80', 'Alat berat terlihat berhenti beroperasi sejak awal bulan.', 'mismatch', '2026-11-25T13:20:00Z'),
  ('AUD-008', 'PRJ-SMG-001', 'Dimas Aditya', 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80', 'Pengaspalan lapis kedua rapi dan marka jalan sementara sudah dipasang.', 'match', '2026-11-24T07:50:00Z'),
  ('AUD-009', 'PRJ-SMG-001', 'Nurul Hidayah', 'https://images.unsplash.com/photo-1584467541268-b040f83be3fd?auto=format&fit=crop&w=800&q=80', 'Pekerjaan trotoar berjalan sesuai jadwal.', 'match', '2026-11-26T15:10:00Z')
ON CONFLICT (id) DO NOTHING;
