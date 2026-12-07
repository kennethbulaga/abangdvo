# Design System — AbangDVO

## 1. Visual World & Mode

- **Surface Mode:** `Operate` — Spatial clarity, outdoor legibility, and rapid scanability outrank decorative expression.
- **Aesthetic Direction:** **Warm Paper & Obsidian Spatial Utility** (Airbnb Map meets Swiss-Grid Discipline).
- **Theme Scope:** **Light & Dark Mode Parity.** Warm paper/stone surfaces in light mode (`#FFFFFF` / `#F2F1EE`) and warm obsidian surfaces in dark mode (`#111110` / `#1C1B19`) with high-contrast ink and zero WebGL compositing lag on mid-range Android phones.

### Solid Two-Tier Materiality & Hard Bans
- **Zero glassmorphism over the map:** Never use `backdrop-blur`, `bg-white/80`, or translucent overlays on top of the MapLibre WebGL canvas.
- **Tier 1 — Floating Map Overlays (`.surface-floating`):** 100% solid `bg-white` (`dark:bg-[#161513]`), hairline `ring-1 ring-black/[0.06]` (`dark:ring-white/[0.08]`), and wide soft ambient shadow `shadow-[0_12px_32px_-8px_rgba(20,20,20,0.10)]`.
- **Tier 2 — Flat Cards, Drawers & Sheets:** Borderless warm stone tonal layering (`--surface` on `--canvas`), zero `1px` structural borders.
- **No luxury/decorative bloat:** No gradient buttons, glowing shadows, heavy hero banners, or marketing fluff.
- **No unlabelled icons or vague prices:** Every pin shows a formatted price (`₱3.5k`); every utility/policy chip uses plain text.

---

## 2. Color Tokens (`oklch` + Hex Reference)

Built on `shadcn` (`base-nova`) CSS variables in `src/app/globals.css`. Warm paper/stone light scale + warm obsidian dark scale + **Deep Pine** (`--accent-brand`) as the single grounded brand accent + amber/red reserved strictly for flood hazards and warnings.

### Light Mode (Warm Paper & Stone)
| Token | CSS Variable | Value (`oklch`) | Hex Approx | Usage |
|---|---|---|---|---|
| Canvas | `--canvas`, `--background`, `--card`, `--popover` | `oklch(1 0 0)` | `#FFFFFF` | Solid drawers, modals, elevated active segments |
| Surface | `--surface`, `--secondary`, `--muted`, `--accent` | `oklch(0.957 0.004 85)` | `#F2F1EE` | Tonal card wells, segmented tracks, inactive budget pills |
| Stone | `--stone`, `--border`, `--input` | `oklch(0.908 0.005 80)` | `#E3E1DE` | Subtle dividers, input borders, hairline strokes |
| Ink | `--ink`, `--foreground`, `--card-foreground`, `--primary` | `oklch(0.191 0 0)` | `#141414` | Primary headings, prices, `+ Submit` CTA, active fills |
| Muted Ink | `--ink-muted`, `--muted-foreground` | `oklch(0.468 0.008 75)` | `#5C5A56` | Secondary metadata, landmarks, inactive toggles |
| Primary Action Ink | `--primary-foreground` | `oklch(1 0 0)` | `#FFFFFF` | Text on `--ink` buttons & active fills |

### Dark Mode (Warm Obsidian)
| Token | CSS Variable | Value (`oklch`) | Hex Approx | Usage |
|---|---|---|---|---|
| Canvas | `--canvas`, `--background`, `--card`, `--popover` | `oklch(0.178 0.003 75)` | `#111110` | Dark drawers, modals, elevated active segments |
| Surface | `--surface`, `--secondary`, `--muted`, `--accent` | `oklch(0.223 0.004 75)` | `#1C1B19` | Dark tonal card wells, segmented tracks |
| Stone | `--stone`, `--border`, `--input` | `oklch(0.278 0.006 75)` | `#2B2926` | Dark subtle dividers, input borders |
| Ink | `--ink`, `--foreground`, `--card-foreground`, `--primary` | `oklch(0.967 0.006 90)` | `#F5F4F0` | Primary headings, prices, `+ Submit` CTA, active fills |
| Muted Ink | `--ink-muted`, `--muted-foreground` | `oklch(0.703 0.011 80)` | `#A39F98` | Secondary metadata, landmarks, inactive toggles |
| Primary Action Ink | `--primary-foreground` | `oklch(0.178 0.003 75)` | `#111110` | Text on `--ink` buttons & active fills |

### Brand & Semantic Status Tokens (MapLibre + Drawer)
| Token | CSS Variable | Light (`oklch` / Hex) | Dark (`oklch` / Hex) | Usage |
|---|---|---|---|---|
| Brand / Verified | `--accent-brand`, `--verified`, `--ring` | `oklch(0.486 0.088 168)` / `#1F6E58` | `oklch(0.665 0.118 164)` / `#34A885` | Deep Pine brand accent, verified badge, active corridor dot, focus rings |
| Verified Tint | `--verified-subtle` | `oklch(0.946 0.022 168)` / `#E6F2EE` | `oklch(0.278 0.044 166)` / `#132E26` | Subtle fill for "Verified X days ago" pill |
| Flood Moderate / Caution | `--flood-moderate` | `oklch(0.769 0.188 70.08)` / `#F59E0B` | `oklch(0.769 0.188 70.08)` / `#F59E0B` | Medium flood-hazard GeoJSON fill/stroke, anti-scam reminder |
| Flood Moderate Tint | `--flood-moderate-subtle` | `oklch(0.962 0.059 95.617)` / `#FEF3C7` | `oklch(0.285 0.065 75)` / `#3B2B0D` | Active flood toggle tint, anti-scam callout |
| Flood High / Destructive | `--flood-high`, `--destructive` | `oklch(0.577 0.245 27.325)` / `#DC2626` | `oklch(0.637 0.237 25.331)` / `#EF4444` | High flood-hazard GeoJSON fill/stroke, "Report Full" / destructive actions |

---

## 3. MapLibre Pin & Layer System

- **Default Price Pin:** Solid `#FFFFFF` pill (`dark:bg-[#161513]`), hairline `ring-1 ring-black/[0.08]`, `#141414` (`dark:#F5F4F0`) bold `tabular-nums` text (e.g., `₱3.5k`), `rounded-full`, tight ambient shadow.
- **Selected / Focused Pin:** Inverted solid `--ink` pill with `--canvas` text and `2px solid` Deep Pine (`--accent-brand`) outer ring, scaled `1.08` (`z-index` elevated).
- **Cluster Bubble:** Solid `--ink` circle, `--canvas` `tabular-nums` count, `2px solid` `--canvas` border.
- **Flood-Hazard GeoJSON Overlay (Off by Default):**
  - Standalone bottom-left `.surface-floating` map-layer control + legend stack.
  - Moderate hazard: fill `#F59E0B` at `0.22` opacity, stroke `#D97706` (`1px`).
  - High hazard: fill `#DC2626` at `0.26` opacity, stroke `#B91C1C` (`1px`).

---

## 4. Typography & Motion

- **Primary Font:** `Inter` (`--font-inter`, mapped to `--font-sans` and `--font-heading`) for all UI copy, prices, and map pins.
- **Monospace Font:** `Geist Mono` (`--font-geist-mono`) only for `/manage/[token]` codes or technical metadata if needed.
- **Heading Tracking:** `--tracking-heading: -0.025em` on wordmark, drawer hero price, and section titles.
- **Numeric Discipline:** Apply `tabular-nums` (`font-variant-numeric: tabular-nums`) on **all** prices (`₱3,500/mo`), pin labels (`₱3.5k`), kWh rates (`₱14.50/kWh`), budget caps, and vacant counts.
- **Damped Motion:** `--ease-damped: cubic-bezier(0.22, 1, 0.36, 1)` with `--duration-ui: 220ms` for interactive state transitions (`transition-[background-color,color,box-shadow]`).

---

## 5. Layout, Concentric Radii & Surfaces

- **Concentric Radius Math:**
  - `--radius-shell: 1.25rem` (`20px`) for outer floating dock with `p-2` (`8px`) padding
  - `--radius-group: 0.75rem` (`12px`) for inner segmented tracks (`20px - 8px = 12px`)
  - `--radius-control: 0.5rem` (`8px`) for nested interactive controls
- **Tonal Layering:** Use borderless `--surface` wells on `--canvas` (`gap-2`, `p-4`) to separate utility breakdown rows (Rent, Move-in, Electricity, Water, Wi-Fi, CR, Curfew) in a scannable 2-column grid.
- **Mobile-First Spatial Layout:**
  - Full-viewport MapLibre canvas (`h-dvh`) with floating `.surface-floating` top dock (Row 1: `AbangDVO`, corridor switcher, vacant count, `Vote Area`, `+ Submit`; Row 2: Room Type segmented group, Budget pills, borderless amenity toggles) and standalone bottom-left `Flood Zones` layer control.
  - **Thumb-Friendly Bottom Drawer (Mobile):** Opens from bottom on pin tap with clear drag handle, lazy-loaded WebP photo strip (max 3), tonal utility grid, *"Verified X days ago"* Deep Pine badge, amber anti-scam reminder directly above the full-width primary **Message Landlord** CTA, and subtle **Report Full** / **Claim/Update** footer actions.
  - **Side Panel (Desktop `>= md`):** `400px` fixed solid `--canvas` panel so the map stays interactive alongside it.
- **Touch Targets:** Minimum `44px` (`min-h-11`) height on all mobile interactive controls (`< md`), stepping down to `min-h-8` / `min-h-9` on desktop.
