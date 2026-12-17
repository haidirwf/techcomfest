# RuangPantau

**Sistem Akuntabilitas & Komparasi Spasial Infrastruktur Publik**  
Web Application Competition **TECHCOMFEST 2027** — Sub-Tema 1: *Smart Governance & Public Service* (SDG 16: *Peace, Justice, and Strong Institutions*).

---

## Ringkasan

**RuangPantau** adalah aplikasi web berbasis GIS untuk memetakan proyek infrastruktur publik, membandingkan efisiensi anggaran antarwilayah secara berdampingan, mendeteksi anomali biaya dan progres secara otomatis, serta membuka ruang verifikasi lapangan oleh masyarakat (*Citizen Audit*).

## Fitur Utama

- **Landing Page & Simulator Anomali (`/`)**: Ringkasan platform dan simulator interaktif untuk menguji ambang batas deteksi anomali secara real-time.
- **Peta Infrastruktur (`/peta`)**: Peta interaktif Leaflet/OpenStreetMap dengan cakupan 28 wilayah dan 171 proyek di Pulau Jawa, filter tersinkron URL (wilayah, kategori, status, tahun anggaran, pencarian), fitur **Lokasi Saya** (*Geolocation*), mode **Daftar**, dan **Ekspor CSV**.
- **Komparasi Spasial Wilayah (`/compare`)**: Perbandingan dua wilayah secara berdampingan (total anggaran, rasio ketepatan waktu, biaya jalan per km, proyek anomali, grafik alokasi & gap progres), lengkap dengan ekspor CSV dan salin tautan.
- **Detail Proyek & Citizen Audit (`/project/:id`)**: Informasi kontrak lengkap, *Banner Peringatan Anomali* otomatis, grafik realisasi, serta form laporan warga (*Citizen Audit*) dengan unggah foto bukti lapangan dan lightbox.
- **Panel Admin (`/admin`)**: Autentikasi admin, CRUD proyek infrastruktur dengan pemilih koordinat peta interaktif, dan moderasi laporan warga.
- **Command Palette (`Ctrl+K` / `Cmd+K`)**: Pencarian cepat proyek, wilayah, dan navigasi halaman.

## Logika Deteksi Anomali Otomatis

Sebuah proyek ditandai berstatus **Anomali** apabila memenuhi minimal satu dari tiga kondisi berikut:
1. **Anomali Biaya (Mark-up)**: Biaya per satuan proyek > `125%` dari rata-rata proyek dengan kategori dan satuan yang sama.
2. **Anomali Serapan (Gap)**: `Serapan Anggaran (%) - Progres Fisik (%) >= 20%`.
3. **Anomali Warga**: Total laporan *Citizen Audit* `>= 3` dan lebih dari `60%` memilih *Tidak Sesuai*.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4
- **GIS & Visualisasi**: `leaflet`, `react-leaflet`, `recharts`, `lucide-react`
- **Backend & Storage**: Supabase (PostgreSQL, Auth, Storage bucket `audit-photos`, Row Level Security) dengan fallback Mode Demo Lokal (`localStorage`)
- **Testing**: Vitest

## Menjalankan Secara Lokal

1. **Instalasi dependensi**
   ```bash
   npm install
   ```

2. **Konfigurasi Environment (Opsional — untuk Supabase Live)**  
   Salin `.env.example` menjadi `.env` dan isi kredensial Supabase Anda:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
   *(Jika `.env` tidak diisi, aplikasi otomatis berjalan menggunakan Mode Demo Lokal).*

3. **Setup Database Supabase**  
   Jalankan [supabase/schema.sql](supabase/schema.sql) lalu [supabase/seed.sql](supabase/seed.sql) di **Supabase SQL Editor**.

4. **Jalankan Development Server**
   ```bash
   npm run dev
   ```

## Verifikasi & Build

```bash
npm run lint   # Type-check TypeScript
npm test       # Jalankan unit test (Vitest)
npm run build  # Build produksi ke folder dist/
```

## Akun Demo Admin (`/admin`)

- **Email**: `admin@semarangkota.go.id`
- **Password**: `siswa123`
