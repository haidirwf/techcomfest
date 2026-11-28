# Product Requirement Document (PRD)

**Nama Produk:** RuangPantau (Sistem Akuntabilitas & Komparasi Spasial Infrastruktur)  
**Kompetisi:** Web Application Competition Techcomfest 2027 — Sub-Tema 1: Smart Governance & Public Service (SDG 16)

---

## 1. Ringkasan Produk

- **Masalah:** Data proyek infrastruktur publik sering tersebar, sulit dipahami warga, dan minim pengawasan lapangan—memicu ketimpangan anggaran antar wilayah serta potensi mark-up atau proyek mangkrak.
- **Solusi:** Web app berbasis GIS yang memetakan proyek infrastruktur, membandingkan efisiensi anggaran antar wilayah secara *side-by-side*, mendeteksi anomali biaya/progres secara otomatis, dan membuka ruang verifikasi foto oleh warga (*Citizen Audit*).
- **Target Pengguna:**
  - **Masyarakat Umum / Warga:** Memantau proyek sekitar, membandingkan wilayah, dan mengirim laporan verifikasi lapangan.
  - **Admin / Instansi Pemerintah:** Mengelola data proyek dan memperbarui progres fisik serta serapan anggaran.

---

## 2. Spesifikasi Fitur (Functional Requirements)

### F1. Dashboard Peta Interaktif (`/`)
- **Peta GIS Full-Screen:** Menampilkan marker proyek dengan kode warna berdasarkan status/anomali:
  - **Hijau:** Berjalan sesuai jadwal / Selesai.
  - **Kuning:** Terlambat (*overdue*).
  - **Merah:** Terdeteksi Anomali (Perlu Audit).
- **Filter & Pencarian:** Filter berdasarkan Wilayah (Kecamatan), Kategori (Jalan, Jembatan, Drainase, Fasum), Status, dan Tahun Anggaran.
- **KPI Summary Bar:** Menampilkan total proyek aktif, total anggaran terserap, dan jumlah proyek berstatus anomali sesuai filter aktif.
- **Side Drawer Preview:** Klik marker membuka panel samping berisi ringkasan (Judul, Nilai Kontrak, Kontraktor, Bar Progres Fisik vs Serapan Dana, dan tombol "Lihat Detail").

### F2. Komparasi Spasial Antar Wilayah (`/compare`)
- **Pemilih Wilayah:** Dropdown untuk memilih Wilayah A vs Wilayah B.
- **Kartu Metrik Berdampingan:** Membandingkan Total Anggaran, Jumlah Proyek, Rasio Ketepatan Waktu (%), Rata-rata Biaya per Satuan (Rp/km untuk kategori Jalan), dan Jumlah Proyek Anomali.
- **Visualisasi Grafik:** Bar chart perbandingan alokasi anggaran per kategori dan gap progres rata-rata antar kedua wilayah.

### F3. Detail Proyek & Citizen Audit (`/project/:id`)
- **Informasi Proyek:** Judul, lokasi (peta mini), kontraktor, sumber dana, nilai kontrak, volume & satuan, serta tanggal mulai–target selesai.
- **Banner Peringatan Anomali:** Muncul otomatis jika proyek memenuhi syarat anomali, disertai penjelasan pemicunya secara transparan.
- **Grafik Realisasi:** Perbandingan visual antara Serapan Anggaran (%) vs Progres Fisik (%).
- **Modul Citizen Audit (Publik):**
  - Form unggah bukti lapangan: Nama Pelapor (bisa anonim), Upload Foto (JPG/PNG), Komentar, dan Pilihan Verifikasi (Sesuai / Tidak Sesuai).
  - Daftar riwayat laporan warga beserta rasio persentase kesesuaian.

### F4. Mesin Deteksi Anomali Otomatis (Business Logic)
Sistem menghitung status anomali secara real-time (di sisi query/service) jika memenuhi minimal satu kondisi berikut:
- **Anomali Biaya (Mark-up):** $\text{Biaya per Satuan} > 125\%$ dari rata-rata biaya proyek dengan kategori dan satuan yang sama.
- **Anomali Serapan (Gap):** $\text{Serapan Anggaran (\%)} - \text{Progres Fisik (\%)} \ge 20\%$.
- **Anomali Warga:** Total laporan Citizen Audit $\ge 3$ dan lebih dari $60\%$ memilih "Tidak Sesuai".

### F5. Panel Admin CRUD (`/admin`)
- **Autentikasi:** Login sederhana via Supabase Auth (Email & Password).
- **Manajemen Proyek:** Tambah proyek baru (termasuk klik peta/input koordinat lat, lng), edit progres fisik & serapan dana, serta hapus proyek.
- **Moderasi Audit:** Melihat daftar laporan warga terbaru.

---

## 3. Kebutuhan Non-Fungsional (Non-Functional Requirements)

- **UI/UX & Estetika (Bobot 25%):** Desain bersih, minimalis, kontras tinggi, tata letak konsisten, tanpa template jadi, dan responsif untuk desktop maupun mobile.
- **Performa (Bobot 30%):** Peta dan filter merespons cepat tanpa reload halaman penuh; bebas bug/error fatal saat diakses publik.
- **Keamanan Data:** Menggunakan Row Level Security (RLS) di Supabase—publik hanya boleh SELECT proyek dan INSERT ke tabel `citizen_audits`, sedangkan INSERT/UPDATE/DELETE proyek hanya untuk Admin terautentikasi.

---

## 4. Arsitektur Teknis & Struktur Data

- **Frontend:** React (Vite) + TypeScript + Tailwind CSS.
- **GIS & Visualisasi:** `react-leaflet` (peta gratis berbasis OpenStreetMap) + `recharts` (grafik komparasi).
- **Backend & Storage:** Supabase (PostgreSQL, Auth, Storage bucket `audit-photos`).
- **Deployment & Repo:** Hosting publik via Vercel; seluruh kode disimpan dalam satu repository GitHub (monorepo).

### Ringkasan Skema Tabel

| Tabel | Kolom Utama |
| :--- | :--- |
| `regions` | `id`, `name`, `population`, `center_lat`, `center_lng` |
| `projects` | `id`, `region_id` (FK), `title`, `category`, `contractor`, `budget_rp`, `volume`, `unit`, `budget_absorbed_pct`, `physical_progress_pct`, `status`, `start_date`, `end_date`, `lat`, `lng` |
| `citizen_audits` | `id`, `project_id` (FK), `reporter_name`, `photo_url`, `comment`, `verdict` (match/mismatch), `created_at` |

---

## 5. Skenario Data Dummy (Untuk Demo & Penilaian)

Gunakan 4 kecamatan di Kota Semarang (**Tembalang**, **Banyumanik**, **Pedurungan**, **Semarang Barat**) dengan total 12–15 proyek dummy:
- **3 Proyek Normal (Hijau):** Progres fisik seimbang dengan serapan dana.
- **2 Proyek Anomali Serapan (Merah):** Misal Perbaikan Drainase Pedurungan (Dana cair 85%, fisik baru 35%).
- **1 Proyek Anomali Biaya (Merah):** Misal Pengaspalan Jalan Lingkar dengan biaya per km 140% di atas rata-rata kecamatan lain.
- **1 Proyek Anomali Warga (Merah):** Klaim progres 90%, tapi 4 dari 5 laporan warga menandai "Tidak Sesuai".
