-- RuangPantau Initial Seed Data (Semarang Infrastructure & Citizen Audits)
-- Jalankan file ini di Supabase SQL Editor setelah menjalankan supabase/schema.sql

-- 1. Regions (4 Kecamatan di Kota Semarang)
INSERT INTO regions (id, name, population, center_lat, center_lng) VALUES
  ('reg-tembalang', 'Tembalang', 194500, -7.0518, 110.4402),
  ('reg-banyumanik', 'Banyumanik', 145200, -7.0672, 110.4158),
  ('reg-pedurungan', 'Pedurungan', 196800, -7.0024, 110.4665),
  ('reg-semarang-barat', 'Semarang Barat', 158900, -6.9852, 110.3845),
  ('reg-jaksel', 'Jakarta Selatan', 2235000, -6.2615, 106.8106),
  ('reg-jakpus', 'Jakarta Pusat', 1057000, -6.1862, 106.8341),
  ('reg-jaktim', 'Jakarta Timur', 3037000, -6.2250, 106.9004),
  ('reg-jakbar', 'Jakarta Barat', 2434000, -6.1674, 106.7637),
  ('reg-bandung', 'Kota Bandung', 2510000, -6.9175, 107.6191),
  ('reg-bekasi', 'Kota Bekasi', 2543000, -6.2383, 106.9756),
  ('reg-bogor', 'Kota Bogor', 1063000, -6.5971, 106.8060),
  ('reg-depok', 'Kota Depok', 2056000, -6.4025, 106.7942),
  ('reg-karawang', 'Kab. Karawang', 2439000, -6.3227, 107.3376),
  ('reg-cirebon', 'Kota Cirebon', 333300, -6.7320, 108.5523),
  ('reg-tasikmalaya', 'Kota Tasikmalaya', 716100, -7.3506, 108.2172),
  ('reg-sukabumi', 'Kota Sukabumi', 346300, -6.9277, 106.9300)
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


-- 4. Additional Projects (DKI Jakarta & Jawa Barat)
INSERT INTO projects (
  id, region_id, title, category, contractor, funding_source,
  budget_rp, volume, unit, budget_absorbed_pct, physical_progress_pct,
  status, fiscal_year, start_date, end_date, lat, lng
) VALUES
  ('PRJ-JKT-001', 'reg-jaksel', 'Revitalisasi Trotoar & Drainase Kemang Raya', 'Drainase', 'PT Jakarta Infrastruktur Pro', 'APBD DKI Jakarta', 9400000000, 1400, 'meter', 82, 79, 'on_track', 2026, '2026-02-15', '2026-12-10', -6.2608, 106.8135),
  ('PRJ-JKT-002', 'reg-jaksel', 'Pembangunan Jembatan Penyeberangan Tebet Eco Park', 'Jembatan', 'PT Baja Karya Mandiri', 'APBD DKI Jakarta', 6200000000, 1, 'paket', 100, 100, 'completed', 2025, '2025-03-01', '2025-11-15', -6.2381, 106.8522),
  ('PRJ-JKT-003', 'reg-jakpus', 'Pengaspalan Ulang Koridor Jalan Salemba Raya', 'Jalan', 'PT Metro Aspal Jaya', 'APBD DKI Jakarta', 12600000000, 2.1, 'km', 88, 52, 'anomaly', 2026, '2026-01-20', '2026-11-30', -6.1944, 106.8498),
  ('PRJ-JKT-004', 'reg-jaktim', 'Normalisasi Saluran Penghubung Cipinang Melayu', 'Drainase', 'CV Tirta Ciliwung', 'APBD DKI Jakarta', 7800000000, 1100, 'meter', 64, 66, 'on_track', 2026, '2026-04-01', '2026-12-28', -6.2456, 106.9061),
  ('PRJ-JKT-005', 'reg-jakbar', 'Pembangunan RTH & Taman Interaktif Kalideres', 'Fasum', 'PT Griya Hijau Abadi', 'APBD DKI Jakarta', 4100000000, 1, 'paket', 58, 49, 'overdue', 2026, '2026-03-10', '2026-11-20', -6.1489, 106.7068),
  ('PRJ-JKT-006', 'reg-jakbar', 'Peningkatan Jalan Daan Mogot Segmen Pesing', 'Jalan', 'PT Nusantara Konstruksi', 'APBN KemenPUPR', 7200000000, 3.0, 'km', 91, 92, 'on_track', 2026, '2026-02-01', '2026-12-15', -6.1618, 106.7689),
  ('PRJ-JBR-001', 'reg-bandung', 'Penataan Koridor Jalan Dago & Jalur Sepeda', 'Jalan', 'PT Parahyangan Karya', 'APBD Kota Bandung', 6500000000, 2.8, 'km', 74, 76, 'on_track', 2026, '2026-03-05', '2026-12-18', -6.8898, 107.6131),
  ('PRJ-JBR-002', 'reg-bandung', 'Pembangunan Kolam Retensi Gedebage Tahap II', 'Drainase', 'PT Citarum Sejahtera', 'APBD Prov. Jawa Barat', 8900000000, 950, 'meter', 84, 48, 'anomaly', 2026, '2026-02-10', '2026-12-01', -6.9522, 107.6975),
  ('PRJ-JBR-003', 'reg-bekasi', 'Pelebaran Jembatan Kali Bekasi Segmen Pekayon', 'Jembatan', 'PT Patriot Konstruksi', 'APBD Kota Bekasi', 11200000000, 1, 'paket', 68, 65, 'on_track', 2026, '2026-04-01', '2026-12-22', -6.2564, 106.9896),
  ('PRJ-JBR-004', 'reg-bekasi', 'Betonisasi Jalan Raya Narogong KM 11', 'Jalan', 'PT Beton Jaya Utama', 'APBD Kota Bekasi', 5400000000, 2.2, 'km', 100, 100, 'completed', 2025, '2025-03-15', '2025-11-10', -6.2912, 106.9985),
  ('PRJ-JBR-005', 'reg-bogor', 'Revitalisasi Jalur Pedestrian Kebun Raya Bogor', 'Fasum', 'CV Pakuan Indah', 'APBD Kota Bogor', 4800000000, 1, 'paket', 80, 83, 'on_track', 2026, '2026-03-20', '2026-12-15', -6.5976, 106.7995),
  ('PRJ-JBR-006', 'reg-depok', 'Peningkatan Jalan Margonda Raya Segmen III', 'Jalan', 'PT Margonda Karya', 'APBD Kota Depok', 10500000000, 1.5, 'km', 79, 75, 'anomaly', 2026, '2026-02-20', '2026-12-10', -6.3726, 106.8322),
  ('PRJ-JBR-007', 'reg-depok', 'Normalisasi Kali Cabang Tengah Sawangan', 'Drainase', 'CV Tirta Depok', 'APBD Kota Depok', 3600000000, 750, 'meter', 55, 46, 'overdue', 2026, '2026-04-10', '2026-11-25', -6.4045, 106.7598),
  ('PRJ-JBR-008', 'reg-karawang', 'Perbaikan Jalan Akses Kawasan Industri Suryacipta', 'Jalan', 'PT Pangkal Perjuangan', 'APBD Kab. Karawang', 8200000000, 3.4, 'km', 71, 74, 'on_track', 2026, '2026-03-01', '2026-12-20', -6.3821, 107.3354),
  ('PRJ-JBR-009', 'reg-cirebon', 'Rehabilitasi Drainase Utama Jalan Siliwangi', 'Drainase', 'CV Grage Mandiri', 'APBD Kota Cirebon', 4300000000, 820, 'meter', 88, 90, 'on_track', 2026, '2026-02-15', '2026-12-05', -6.7115, 108.5568),
  ('PRJ-JBR-010', 'reg-tasikmalaya', 'Pembangunan Jembatan Penghubung Cibeureum', 'Jembatan', 'PT Priangan Konstruksi', 'APBD Prov. Jawa Barat', 7900000000, 1, 'paket', 62, 64, 'on_track', 2026, '2026-04-05', '2026-12-28', -7.3612, 108.2415),
  ('PRJ-JBR-011', 'reg-sukabumi', 'Revitalisasi Alun-Alun & Pasar Pelita Sukabumi', 'Fasum', 'PT Bumi Pasundan', 'APBD Kota Sukabumi', 6100000000, 1, 'paket', 100, 100, 'completed', 2025, '2025-02-10', '2025-11-30', -6.9218, 106.9274)
ON CONFLICT (id) DO NOTHING;

-- 5. Additional Citizen Audits
INSERT INTO citizen_audits (id, project_id, reporter_name, photo_url, comment, verdict, created_at) VALUES
  ('AUD-010', 'PRJ-JKT-003', 'Fajar Nugroho', 'https://images.unsplash.com/photo-1590496793929-36417d3117de?auto=format&fit=crop&w=800&q=80', 'Pengaspalan di sisi timur Salemba masih bergelombang dan belum selesai sesuai target.', 'mismatch', '2026-11-27T09:40:00Z'),
  ('AUD-011', 'PRJ-JBR-002', 'Dedi Kurniawan', 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80', 'Kolam retensi Gedebage baru digali sebagian, pompa air belum terpasang.', 'mismatch', '2026-11-28T11:15:00Z'),
  ('AUD-012', 'PRJ-JBR-001', 'Nadia Putri', 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80', 'Jalur sepeda dan trotoar di Dago sudah rapi dan nyaman digunakan.', 'match', '2026-11-29T14:05:00Z')
ON CONFLICT (id) DO NOTHING;
