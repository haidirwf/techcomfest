# RuangPantau — Design System

> "Calm, warm, high-clarity civic accountability interface."

Dokumen ini mendefinisikan sistem desain resmi **RuangPantau** (*Sistem Akuntabilitas & Komparasi Spasial Infrastruktur Publik*) yang diimplementasikan pada [src/index.css](src/index.css). Aplikasi beroperasi secara eksklusif dalam **light mode**.

---

## 1. Filosofi Desain

- **Warm Neutrality**: Kanvas off-white hangat (`#fbfaf8`) dengan permukaan kartu putih (`#ffffff`) dan pembatas stone-tinted (`#e9e7e2`) untuk kenyamanan baca data anggaran dan peta spasial.
- **Always Paired Semantic Indicators**: Status proyek (`Sesuai Jadwal`, `Terlambat`, `Terdeteksi Anomali`) selalu ditampilkan sebagai badge terstruktur dengan label teks dan ikon/warna semantik—dilarang menggunakan dot-pill dekoratif atau sparkle/AI badge.
- **4pt Spatial Grid**: Seluruh spasi, ukuran tombol, radius, dan ritme layout mengacu pada skala dasar 4px.
- **Tabular Data Precision**: Nominal rupiah, persentase, ID proyek, dan koordinat geografis menggunakan font monospace (`Geist Mono`) dengan `font-variant-numeric: tabular-nums`.

---

## 2. Color System (Light Mode)

### Surfaces & Backgrounds

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg` | `#fbfaf8` | Main application canvas |
| `--bg-side` | `#f4f3f0` | Sidebar header & secondary panels |
| `--surface` | `#ffffff` | Cards, panels, popovers, primary containers |
| `--surface-2` | `#f6f5f2` | Hover states, subtle fills |
| `--surface-3` | `#eeede9` | Tertiary surfaces, active pills, progress tracks |
| `--sunken` | `#f7f6f3` | Recessed areas, input wells, KPI strips |
| `--overlay` | `rgba(24, 22, 19, 0.28)` | Modal & dialog backdrops |

### Borders & Dividers

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--border` | `#e9e7e2` | Default card, input, and container borders |
| `--border-strong` | `#dad7d0` | Emphasized borders, secondary button outlines |
| `--divider` | `#f0eeea` | Subtle row separators and hairlines |

### Text Hierarchy

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--text` | `#1d1c1a` | Primary headings and body copy |
| `--text-2` | `#57544e` | Secondary copy, metadata |
| `--text-3` | `#6b6760` | Muted labels, section headers |
| `--text-4` | `#8c8880` | Placeholders, disabled text, faint hints |
| `--text-inv` | `#ffffff` | Text on high-contrast/inverted surfaces |

### Accent System

- `--acc-l` / `--accent`: `#4b5bd6` (default indigo)
- `--on-accent`: `#ffffff`
- `--accent-soft`: `color-mix(in srgb, var(--accent) 10%, transparent)`
- `--accent-line`: `color-mix(in srgb, var(--accent) 38%, transparent)`

Varian opsional melalui `data-accent`: `blue` (`#2f6cd4`), `violet` (`#7348cc`), `teal` (`#1a7f7a`), `rose` (`#b93d68`), `graphite` (`#34332f`).

### Semantic & Status Colors

| Token | Value | Meaning |
| :--- | :--- | :--- |
| `--green` | `#25754b` | Berjalan Sesuai Jadwal / Selesai / Sesuai |
| `--amber` | `#8f5e0e` | Terlambat (*Overdue*) |
| `--red` | `#b23c30` | Terdeteksi Anomali / Tidak Sesuai |
| `--blue` | `#3570c4` | Info / Links |
| `--violet` | `#7652c2` | Secondary chart series |
| `--teal` | `#1e8580` | Category accent |
| `--rose` | `#bc4270` | Category accent |
| `--orange` | `#c0612b` | Category accent |
| `--gray` | `#8a867e` | Neutral |

### Elevation & Shadows

- `--shadow-sm`: `0 1px 2px rgba(28, 25, 20, 0.05)`
- `--shadow-card`: `0 1px 2px rgba(28, 25, 20, 0.04), 0 0 0 1px var(--border)`
- `--shadow-pop`: `0 8px 24px rgba(28, 25, 20, 0.1), 0 0 0 1px var(--border)`
- `--shadow-drag`: `0 14px 32px rgba(28, 25, 20, 0.14), 0 0 0 1px var(--border-strong)`

---

## 3. Typography & Scale

- **Primary Sans (`--font`)**: `'Geist', ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`
- **Monospace (`--mono`)**: `'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`

| Token | Size | Usage |
| :--- | :--- | :--- |
| `--fs-2xl` | `23px` | Page titles |
| `--fs-xl` | `19px` | Section headings |
| `--fs-lg` | `16px` | Card titles |
| `--fs-md` | `14.5px` | Emphasized body |
| `--fs` | `13.5px` | Default body & table text |
| `--fs-sm` | `12.5px` | Controls, filter inputs, secondary metadata |
| `--fs-xs` | `12px` | Badges, captions |
| `--fs-2xs` | `11px` | Uppercase section micro-labels |

---

## 4. Component Primitives (`src/index.css`)

- **`.card`**: Surface `#ffffff` dengan radius `--r` (`8px`) dan `--shadow-card`.
- **`.btn`**: Tinggi terstandar (`btn-sm`: `28px`, `btn-md`: `32px`, `btn-lg`: `36px`) dengan varian `.btn-primary`, `.btn-secondary`, `.btn-ghost`, dan `.btn-danger`.
- **`.font-mono-data`**: Mengaktifkan `--mono` dan `font-variant-numeric: tabular-nums`.
- **Leaflet GIS**: `.leaflet-tile-pane` menggunakan filter `saturate(0.78) contrast(0.96) brightness(1.02)` agar peta OpenStreetMap menyatu dengan kanvas hangat `#fbfaf8`.
