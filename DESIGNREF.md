# Gr8r Studio — Design System

> "A calm, structured project management workspace."

This document defines the visual language, design tokens, typography, layout architecture, and component patterns used in **Gr8r Studio**, derived from `src/styles/tokens.css`, `src/styles/components.css`, and `src/pages/design-system.js`.

---

## 1. Design Philosophy & Aesthetic

- **Calm & Warm Neutrality**: Warm off-white (`#fbfaf8`) and stone-tinted surfaces in light mode; deep warm charcoal (`#1a1a19` / `#151514`) in dark mode. Dark mode is **redefined, not inverted**.
- **Single Horizontal Content Edge**: Breadcrumbs, page headers, toolbars, lists, tables, and boards share one consistent `--gutter: 24px` horizontal edge.
- **Always Paired Semantic Indicators**: Status, priority, and labels are never communicated by color alone—they are always paired with text or a tooltip.
- **4pt Spatial Grid**: All spacing, sizing, and layout rhythms follow a strict 4px base scale.

---

## 2. Color System

### Surfaces & Backgrounds

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--bg` | `#fbfaf8` | `#1a1a19` | Main application canvas |
| `--bg-side` | `#f4f3f0` | `#151514` | Sidebar navigation background |
| `--surface` | `#ffffff` | `#1d1d1c` | Cards, panels, popovers, primary containers |
| `--surface-2` | `#f6f5f2` | `#252524` | Secondary surfaces, hover states, subtle fills |
| `--surface-3` | `#eeede9` | `#2d2d2b` | Tertiary surfaces, active pills, pressed states |
| `--sunken` | `#f7f6f3` | `#181817` | Recessed areas, input wells |
| `--overlay` | `rgba(24, 22, 19, 0.28)` | `rgba(0, 0, 0, 0.55)` | Modal & drawer backdrops |

### Borders & Dividers

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--border` | `#e9e7e2` | `#2c2b29` | Default card, input, and container borders |
| `--border-strong` | `#dad7d0` | `#3a3936` | Emphasized borders, secondary button outlines |
| `--divider` | `#f0eeea` | `#252523` | Subtle row separators and hairlines |

### Text Hierarchy

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--text` | `#1d1c1a` | `#eceae5` | Primary headings and body copy |
| `--text-2` | `#57544e` | `#b5b2ab` | Secondary copy, metadata |
| `--text-3` | `#6b6760` | `#9a968f` | Muted labels, section headers |
| `--text-4` | `#8c8880` | `#6f6c66` | Placeholders, disabled text, faint hints |
| `--text-inv` | `#ffffff` | `#151514` | Text on inverted/high-contrast surfaces |

### Accent System (Swappable via `data-accent`)

Default accent uses `--acc-l: #4b5bd6` (Light) and `--acc-d: #8e9af3` (Dark), with `--on-accent` (`#ffffff` light / `#12131c` dark).
Derived tokens:
- `--accent-soft`: `color-mix(in srgb, var(--accent) 10%, transparent)`
- `--accent-line`: `color-mix(in srgb, var(--accent) 38%, transparent)`

Supported `data-accent` variants:
- `blue`: `#2f6cd4` (light) / `#74a7f0` (dark)
- `violet`: `#7348cc` (light) / `#ae93f0` (dark)
- `teal`: `#1a7f7a` (light) / `#5cc4ba` (dark)
- `rose`: `#b93d68` (light) / `#ec8dae` (dark)
- `graphite`: `#34332f` (light) / `#d9d6cf` (dark)

### Semantic & Status Colors

| Token | Light Mode | Dark Mode | Meaning |
| :--- | :--- | :--- | :--- |
| `--green` | `#25754b` | `#5cba86` | Success / Done |
| `--amber` | `#8f5e0e` | `#d8a443` | Warning / In Progress |
| `--red` | `#b23c30` | `#e57d70` | Error / Urgent |
| `--blue` | `#3570c4` | `#72a5ea` | Info / Links |
| `--violet` | `#7652c2` | `#a98deb` | Review |
| `--teal` | `#1e8580` | `#58c0b6` | Accent / Tag |
| `--rose` | `#bc4270` | `#e68aab` | Accent / Tag |
| `--orange` | `#c0612b` | `#e3925f` | Accent / Tag |
| `--gray` | `#8a867e` | `#8f8b84` | Neutral |

Task Status Tokens:
- `--st-backlog`: `#a29e96` (light) / `#6f6c66` (dark)
- `--st-todo`: `#7c7870` (light) / `#a6a39c` (dark)
- `--st-progress`: `#c88a14` (light) / `#d8a443` (dark)
- `--st-review`: `#7652c2` (light) / `#a98deb` (dark)
- `--st-done`: `#2e8456` (light) / `#5cba86` (dark)

---

## 3. Typography

- **Primary Sans (`--font`)**: `'Geist', ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`
- **Monospace (`--mono`)**: `'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`

### Type Scale

| Role | Token | Size | Weight | Example Usage |
| :--- | :--- | :--- | :--- | :--- |
| Page Title | `--fs-2xl` | `23px` | `600` | Project / Page headers |
| Section Title | `--fs-xl` | `19px` | `600` | Major section headings |
| Large | `--fs-lg` | `16px` | `500–600` | Card / modal titles |
| Subsection | `--fs-md` | `14.5px` | `600` | Subtasks, panel headers |
| Body (Default) | `--fs` | `13.5px` | `400` | Task descriptions, primary copy |
| Secondary | `--fs-sm` | `12.5px` | `400` | Timestamps, secondary info |
| Metadata | `--fs-xs` | `12px` | `500` | Task IDs (`WEB-109`), due dates |
| Label | `--fs-2xs` | `11px` | `600` | Uppercase section labels (`letter-spacing: 0.06em`) |

---

## 4. Spacing, Radius & Elevation

### Spacing Scale (4pt Base)
- `--s-1`: `4px`
- `--s-2`: `8px`
- `--s-3`: `12px`
- `--s-4`: `16px`
- `--s-5`: `20px`
- `--s-6`: `24px`
- `--s-8`: `32px`
- `--s-10`: `40px`
- `--s-12`: `48px`

### Border Radius
- `--r-xs`: `4px` (badges, small pills)
- `--r-sm`: `6px` (buttons, inputs, sidebar items)
- `--r`: `8px` (cards, panels, dropdowns)
- `--r-lg`: `10px` (modals, large containers)
- `--r-full`: `999px` (avatars, status pills)

### Elevation & Shadows
- `--shadow-sm`: Subtle resting lift (`0 1px 2px rgba(28, 25, 20, 0.05)`)
- `--shadow-card`: Card resting state with hairline border (`0 1px 2px rgba(28, 25, 20, 0.04), 0 0 0 1px var(--border)`)
- `--shadow-pop`: Popovers, menus, command palette
- `--shadow-drag`: Elevated dragging state for board cards & list rows

---

## 5. Layout & Density

### Shell Dimensions
- `--side-w`: `252px` (Sidebar width)
- `--topbar-h`: `46px` (Top navigation bar height)
- `--gutter`: `24px` (Shared horizontal content padding)

### Density Modes
- **Default**: `--side-row: 30px`, `--row-h: 40px`, `--card-pad: 10px`
- **Compact Sidebar (`data-side='compact'`)**: `--side-row: 26px`
- **Compact Content (`data-density='compact'`)**: `--row-h: 34px`, `--card-pad: 8px`

---

## 6. Motion & Transitions

- `--dur`: `140ms` (Standard micro-interaction duration)
- `--ease`: `cubic-bezier(0.23, 1, 0.32, 1)` (Smooth deceleration)
- `--spring`: `cubic-bezier(0.34, 1.56, 0.64, 1)` (Playful pop/scale)
- `--ease-drawer`: `cubic-bezier(0.32, 0.72, 0, 1)` (Slide-over drawer easing)

---

## 7. Core Components & Views

- **Buttons (`.btn`)**: Heights `--h-xs` (`22px`), `--h-sm` (`26px`), `--h-md` (`30px`), `--h-lg` (`36px`). Variants include `.btn-primary`, `.btn-secondary`, ghost, and icon buttons with `scale(0.97)` active press feedback.
- **Task Views**: List (`src/views/` & `src/components/task-list.js`), Kanban Board (`board.js`), Calendar (`calendar.js`), Timeline (`timeline.js`), and Files (`files.js`).
- **Overlays**: Command Palette (`palette.js`), Slide-over Task Drawer (`drawer.js`), Modals (`modals.js`), Popovers (`popovers.js`), Context Menus (`context-menu.js`), and Toasts (`toast.js`).
- **Icons**: Powered by `lucide` (`src/core/icons.js`).
