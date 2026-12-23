<div align="center">
  <img src="public/favicon.svg" alt="RuangPantau Logo" width="84" height="84" />

  # RuangPantau
  ### Sistem Akuntabilitas & Komparasi Spasial Infrastruktur Publik

  [![Version](https://img.shields.io/badge/version-1.0.0-2563EB.svg)](package.json)
  [![TECHCOMFEST 2027](https://img.shields.io/badge/TECHCOMFEST-2027-2563EB.svg)](PRD.md)
  [![React 19](https://img.shields.io/badge/React-19.0-61DAFB?style=flat&logo=react)](https://react.dev/)
  [![Vite 6](https://img.shields.io/badge/Vite-6.2-646CFF?style=flat&logo=vite)](https://vitejs.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
  [![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?style=flat&logo=leaflet)](https://leafletjs.com/)
  [![Supabase](https://img.shields.io/badge/Supabase-Database%20%26%20Auth-3ECF8E?style=flat&logo=supabase)](https://supabase.com/)

</div>

<br />

**RuangPantau** adalah aplikasi web berbasis GIS untuk memetakan proyek infrastruktur publik, membandingkan efisiensi anggaran antarwilayah secara berdampingan, mendeteksi anomali biaya dan progres secara otomatis, serta membuka ruang verifikasi lapangan oleh masyarakat (*Citizen Audit*).

Proyek ini dibuat untuk **Web Application Competition TECHCOMFEST 2027** — Sub-Tema 1: *Smart Governance & Public Service* (SDG 16: *Peace, Justice, and Strong Institutions*).

---

## Daftar Isi

1. [Latar Belakang & Tujuan](#-latar-belakang--tujuan)
2. [Fitur Utama](#-fitur-utama)
3. [Logika Deteksi Anomali Otomatis](#-logika-deteksi-anomali-otomatis)
4. [Standar Desain UI/UX](#-standar-desain-uiux)
5. [Peta Rute & Navigasi Aplikasi](#-peta-rute--navigasi-aplikasi)
6. [Teknologi & Dependensi](#-teknologi--dependensi)
7. [Panduan Instalasi & Menjalankan Lokal](#-panduan-instalasi--menjalankan-lokal)
8. [Konfigurasi Environment & Database Supabase](#-konfigurasi-environment--database-supabase)
9. [Struktur Direktori Proyek](#-struktur-direktori-proyek)
10. [Akun Demo Admin & Dokumentasi Terkait](#-akun-demo-admin--dokumentasi-terkait)

---

## 📖 Latar Belakang & Tujuan

Data proyek infrastruktur publik sering kali tersebar, sulit dibaca oleh masyarakat umum, dan minim pengawasan langsung di lapangan. Kondisi ini membuka celah ketimpangan anggaran antarwilayah, keterlambatan proyek, maupun potensi *mark-up* biaya.

**RuangPantau** menjawab masalah tersebut lewat tiga pendekatan utama:
- **Transparansi Spasial:** Semua proyek ditampilkan di peta interaktif agar mudah dipantau berdasarkan wilayah, kategori, dan status.
- **Perbandingan Berbasis Data:** Membandingkan efisiensi anggaran dan ketepatan waktu antarwilayah secara berdampingan (*side-by-side*).
- **Pengawasan Warga (*Citizen Audit*):** Membuka ruang laporan verifikasi lapangan lengkap dengan bukti foto dan moderasi admin.

---

## ⚡ Fitur Utama

### 1. Landing Page & Simulator Anomali (`/`)
- Ringkasan fungsi utama platform dan simulator interaktif untuk menguji ambang batas deteksi anomali secara *real-time*.

### 2. Peta Infrastruktur Interaktif (`/peta`)
- Peta GIS berbasis **Leaflet / OpenStreetMap** yang mencakup 28 wilayah dan 171 proyek di Pulau Jawa.
- Filter tersinkron dengan URL (wilayah, kategori, status, tahun anggaran, pencarian).
- Fitur **Lokasi Saya** (*Geolocation*), mode tampilan **Daftar**, side drawer ringkasan proyek, dan **Ekspor CSV**.

### 3. Komparasi Spasial Wilayah (`/compare`)
- Perbandingan dua wilayah secara berdampingan: total anggaran, jumlah proyek, rasio ketepatan waktu, biaya jalan per km, dan jumlah proyek anomali.
- Grafik alokasi anggaran & gap progres, lengkap dengan **Ekspor CSV** dan **Salin Tautan**.

### 4. Detail Proyek & Citizen Audit (`/project/:id`)
- Informasi kontrak lengkap, peta mini lokasi, *Banner Peringatan Anomali* otomatis, dan grafik realisasi.
- Form laporan warga (*Citizen Audit*) dengan unggah foto bukti lapangan (JPG/PNG) dan pratinjau lightbox.

### 5. Panel Admin CRUD (`/admin`)
- Autentikasi admin via Supabase Auth.
- CRUD proyek infrastruktur dengan pemilih koordinat peta interaktif serta moderasi laporan warga.

### 6. Command Palette (`Ctrl+K` / `Cmd+K`)
- Pencarian cepat proyek, wilayah, dan navigasi antarhalaman.

---

## 🚨 Logika Deteksi Anomali Otomatis

Sebuah proyek otomatis ditandai berstatus **Anomali** apabila memenuhi minimal satu dari tiga kondisi berikut:

1. **Anomali Biaya (*Mark-up*):** Biaya per satuan proyek > `125%` dari rata-rata proyek dengan kategori dan satuan yang sama.
2. **Anomali Serapan (Gap):** `Serapan Anggaran (%) - Progres Fisik (%) >= 20%`.
3. **Anomali Warga:** Total laporan *Citizen Audit* `>= 3` dan lebih dari `60%` memilih *Tidak Sesuai*.

---

## 🎨 Standar Desain UI/UX

RuangPantau menggunakan sistem desain *light-mode* yang bersih, kontras tinggi, dan berfokus pada keterbacaan data publik:

| Unsur Desain | Penerapan & Standar Nilai |
| :--- | :--- |
| **Primary / CTA** | Royal Blue (`#2563EB`, container `#EEF0FF`) |
| **Status Normal / Selesai** | Teal Status (`#0D9488`, container `#B3FFF3`) |
| **Status Terlambat (*Overdue*)** | Amber Due (`#F59E0B` / `#855300`, container `#FFEEDE`) |
| **Status Anomali** | Error Red (`#BA1A1A`) |
| **Surface & Netral** | Canvas `#F8FAFC`, Card `#FFFFFF`, Border `#E2E8F0` |
| **Tipografi** | **Mulish** (judul), **Instrument Sans** (UI/isi), **Spline Sans Mono** (angka & koordinat `tabular-nums`) |
| **Grid & Radius** | Ritme 4pt/8pt, sudut `6px`–`16px`, bayangan ambient lembut |

---

## 🗺️ Peta Rute & Navigasi Aplikasi

| Rute URL | Akses | Deskripsi & Fungsi |
| :--- | :--- | :--- |
| `/` | Publik | **Landing Page & Simulator Anomali** |
| `/peta` | Publik | **Peta Infrastruktur Interaktif** (GIS Leaflet, filter URL, ekspor CSV) |
| `/compare` | Publik | **Komparasi Spasial Antarwilayah** (side-by-side & grafik) |
| `/project/:id` | Publik | **Detail Proyek & Citizen Audit** (laporan warga & unggah foto) |
| `/admin` | Terotentikasi | **Panel Admin** (CRUD proyek & moderasi laporan) |
| `*` | Publik | **Halaman 404** (fallback rute tidak ditemukan) |

---

## 🛠️ Teknologi & Dependensi

- **Core Framework:** [React 19](https://react.dev/) + [Vite 6.2](https://vitejs.dev/)
- **Bahasa:** [TypeScript 5.7](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **GIS & Visualisasi:** [Leaflet](https://leafletjs.com/), `react-leaflet`, [Recharts](https://recharts.org/)
- **Ikon & Routing:** [Lucide React](https://lucide.dev/), [React Router v7](https://reactrouter.com/)
- **Backend & Storage:** [Supabase](https://supabase.com/) (PostgreSQL, Auth, Storage bucket `audit-photos`, Row Level Security) dengan fallback Mode Demo Lokal (`localStorage`)
- **Testing:** [Vitest](https://vitest.dev/)

---

## 💻 Panduan Instalasi & Menjalankan Lokal

### 1. Clone Repository
```bash
git clone https://github.com/haidirwf/techcomfest.git
cd techcomfest
```

### 2. Instal Dependensi
```bash
npm install
```

### 3. Jalankan Development Server
```bash
npm run dev
```

### 4. Verifikasi & Build Produksi
```bash
npm run lint   # Type-check TypeScript
npm test       # Jalankan unit test (Vitest)
npm run build  # Build produksi ke folder dist/
```

---

## 🗄️ Konfigurasi Environment & Database Supabase

Jika `.env` tidak diisi, aplikasi otomatis berjalan menggunakan **Mode Demo Lokal** (`localStorage`). Untuk mengaktifkan Supabase Live:

1. Salin `.env.example` menjadi `.env` dan isi kredensial Supabase:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

2. Jalankan [supabase/schema.sql](supabase/schema.sql) lalu [supabase/seed.sql](supabase/seed.sql) di **Supabase SQL Editor**.

---

## 📂 Struktur Direktori Proyek

```text
tekomfes/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── AnimatedNumber.tsx
│   │   ├── CommandPalette.tsx
│   │   ├── MapDrawer.tsx
│   │   ├── Navbar.tsx
│   │   ├── ProgressPair.tsx
│   │   └── StatusBadge.tsx
│   ├── context/
│   │   └── DataContext.tsx
│   ├── data/
│   │   └── seed.ts
│   ├── lib/
│   │   ├── anomaly.ts
│   │   ├── anomaly.test.ts
│   │   ├── csv.ts
│   │   └── supabase.ts
│   ├── pages/
│   │   ├── LandingPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── ComparePage.tsx
│   │   ├── ProjectDetailPage.tsx
│   │   └── AdminPage.tsx
│   ├── services/
│   │   └── dataService.ts
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── supabase/
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 📚 Akun Demo Admin & Dokumentasi Terkait

- **Akun Demo Admin (`/admin`):**
  - **Email:** `admin@semarangkota.go.id`
  - **Password:** `siswa123`
- **Spesifikasi Produk:** Baca selengkapnya pada [PRD.md](PRD.md).
- **Sistem Desain:** Lihat panduan visual pada [DESIGN.md](DESIGN.md).
- **Panduan Pengembangan:** Lihat catatan arsitektur pada [AGENTS.md](AGENTS.md).
