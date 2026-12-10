---
name: "RuangPantau Design System"
description: "Clean, high-clarity light-mode civic accountability design system with royal blue accents, teal status indicators, and amber urgency cues."
---

# RuangPantau — Design System

## Overview

RuangPantau menggunakan sistem desain light-mode bergaya **Corporate / Modern** yang bersih, berjarak lega, dan berfokus pada keterbacaan cepat untuk data spasial, anggaran publik, dan laporan warga (*Citizen Audit*). Setiap permukaan memprioritaskan kejelasan informasi tanpa noise visual.

## Colors

Palet memadukan kanvas cool slate (`#F8FAFC`) dan kartu putih bersih (`#FFFFFF`) dengan **Royal Blue** (`#2563EB`) untuk aksi utama dan navigasi aktif, **Teal Status** (`#0D9488`) untuk status berjalan sesuai jadwal/selesai, **Amber Due** (`#F59E0B` / `#855300`) untuk keterlambatan, dan **Error Red** (`#BA1A1A`) untuk anomali.

- **Primary (`#2563EB`):** Aksi utama (CTA, Submit, Fokus Peta), status navigasi aktif, dan indikator progres.
- **Teal Status (`#0D9488`):** Menandakan proyek berjalan sesuai jadwal, selesai, atau laporan warga sesuai.
- **Amber Due (`#F59E0B`):** Menandakan proyek terlambat (*overdue*) tanpa kelelahan visual warna merah.
- **Error / Anomaly (`#BA1A1A`):** Menandakan anomali biaya, serapan anggaran, atau ketidaksesuaian laporan warga.
- **Surfaces:** Kanvas halaman `#F8FAFC` dengan kartu `#FFFFFF` yang dipisahkan garis tipis `#E2E8F0` dan bayangan ambient lembut.

```yaml
colors:
  royal-blue: "#2563EB"
  teal-status: "#0D9488"
  amber-due: "#F59E0B"
  light:
    primary: "#2563EB"
    on-primary: "#FFFFFF"
    primary-container: "#EEF0FF"
    on-primary-container: "#002A78"
    secondary: "#0D9488"
    on-secondary: "#FFFFFF"
    secondary-container: "#B3FFF3"
    on-secondary-container: "#003732"
    warning: "#855300"
    on-warning: "#FFFFFF"
    warning-container: "#FFEEDE"
    on-warning-container: "#472A00"
    surface: "#F8FAFC"
    on-surface: "#0B1C30"
    surface-container-lowest: "#FFFFFF"
    surface-container: "#F1F5F9"
    surface-container-high: "#E2E8F0"
    on-surface-variant: "#505F76"
    outline: "#8292AA"
    outline-variant: "#E2E8F0"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
```

## Typography

RuangPantau menggunakan **Mulish** untuk judul geometris yang jelas, **Instrument Sans** untuk label UI dan teks isi, serta **Spline Sans Mono** untuk nominal rupiah, persentase, ID proyek, dan koordinat geografis (`tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Mulish"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Mulish"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Mulish"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Mulish"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Mulish"
    fontSize: 17px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: -0.1px
  title-sm:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Antarmuka mengikuti ritme **4pt/8pt spatial grid** dengan padding halaman konsisten (`16px` mobile, `24px` desktop) dan jarak antar section `24px`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 20px
  section: 24px
  page-margin: 20px
```

## Elevation & Depth

Menggunakan **Ambient Shadows** lembut yang dipadukan dengan border hairline `#E2E8F0` pada kartu `#FFFFFF` di atas kanvas `#F8FAFC`.

## Shapes

Kartu dan kontainer menggunakan sudut membulat yang konsisten: `16px` (`lg`) untuk modal dan kartu besar, `12px` (`DEFAULT`) untuk kartu dan panel, `10px` (`sm`) untuk tombol dan input, `6px` (`xs`) untuk badge status terstruktur, dan `9999px` (`full`) untuk progress bar.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interaksi responsif dan cepat: transisi state (hover/active/tab) selesai dalam `120ms ease-out`, sedangkan masuknya permukaan baru (halaman/modal/drawer) menggunakan `220ms cubic-bezier(0.2, 0, 0, 1)` tanpa animasi looping dekoratif.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & UI Guardrails

- **Bahasa:** Bahasa Indonesia yang jelas, objektif, dan berorientasi data publik.
- **Label Tombol:** Frasa kata kerja langsung (*Buka Peta*, *Salin Tautan*, *Ekspor CSV*, *Kirim Laporan*).
- **Angka & Tanggal:** Format `tabular-nums` menggunakan `Spline Sans Mono` untuk nominal rupiah, persentase, dan koordinat.
- **Larangan Dot Pill & Sparkle Badge:** Status proyek wajib menggunakan badge terstruktur dengan label dan ikon semantik resmi; dilarang menggunakan dot pill berkedip atau badge kilau/AI dekoratif.
