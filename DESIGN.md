# Design System — AbangDVO

## 1. Visual World & Mode

- **Surface Mode:** `Operate` — Scanability, outdoor legibility, and spatial clarity outrank decorative expression.
- **Aesthetic Direction:** **Crisp Functional Utility** (Airbnb Map meets Swiss-Grid Minimalism).
- **Theme Scope (V1):** **Light mode only.** Pure solid white surfaces (`#FFFFFF`) over light vector map tiles for maximum outdoor sunlight contrast and zero WebGL compositing lag on mid-range Android phones.

### Hard Bans (Never Violate)
- **Zero glassmorphism over the map:** Never use `backdrop-blur`, `bg-white/80`, or translucent overlays on top of the MapLibre WebGL canvas. Use solid `#FFFFFF` surfaces with crisp `1px` borders and tight elevation shadows.
- **No luxury/decorative bloat:** No gradient buttons, glowing shadows, heavy hero banners, or marketing fluff.
- **No unlabelled icons or vague prices:** Every pin shows a formatted price (`₱3.5k`); every utility/policy chip uses plain text.

---

## 2. Color Tokens (`oklch` + Hex Reference)

Built on `shadcn` (`base-nova`) CSS variables in `src/app/globals.css`. Neutral zinc foundation + **one** emerald accent for active/verified states + amber/red reserved strictly for flood hazards and warnings.

### Core UI Surfaces & Text
| Token | CSS Variable | Value (`oklch`) | Hex Approx | Usage |
|---|---|---|---|---|
| Canvas / Card | `--background`, `--card`, `--popover` | `oklch(1 0 0)` | `#FFFFFF` | Solid cards, filter bar, bottom/side drawer, modals |
| Subtle Surface | `--secondary`, `--muted` | `oklch(0.967 0.001 286.375)` | `#F4F4F5` (`zinc-100`) | Inactive chips, utility breakdown cells, image skeleton |
| Primary Ink | `--foreground`, `--card-foreground` | `oklch(0.141 0.005 285.823)` | `#09090B` (`zinc-950`) | Primary headings, prices, active monochrome pins |
| Muted Ink | `--muted-foreground` | `oklch(0.442 0.017 285.786)` | `#52525B` (`zinc-600`) | Secondary metadata, landmarks, helper copy |
| Hairline Border | `--border`, `--input` | `oklch(0.92 0.004 286.32)` | `#E4E4E7` (`zinc-200`) | 1px card/drawer/chip borders, Swiss-grid dividers |
| Primary Action | `--primary` | `oklch(0.141 0.005 285.823)` | `#09090B` (`zinc-950`) | Primary buttons, selected filter chips |
| Primary Action Ink | `--primary-foreground` | `oklch(1 0 0)` | `#FFFFFF` | Text on primary buttons & active chips |
| Focus Ring | `--ring` | `oklch(0.596 0.145 163.225)` | `#059669` (`emerald-600`) | Keyboard focus rings |

### Semantic Status & Spatial Tokens (MapLibre + Drawer)
| Token | CSS Variable | Value (`oklch`) | Hex Approx | Usage |
|---|---|---|---|---|
| Verified / Active | `--verified` | `oklch(0.596 0.145 163.225)` | `#059669` (`emerald-600`) | Verified freshness badge, active vacant status, selected pin ring |
| Verified Tint | `--verified-subtle` | `oklch(0.95 0.052 163.051)` | `#D1FAE5` (`emerald-100`) | Subtle fill for "Verified X days ago" pill |
| Flood Moderate / Caution | `--flood-moderate` | `oklch(0.769 0.188 70.08)` | `#F59E0B` (`amber-500`) | Medium flood-hazard GeoJSON fill/stroke, anti-scam reminder border |
| Flood Moderate Tint | `--flood-moderate-subtle` | `oklch(0.962 0.059 95.617)` | `#FEF3C7` (`amber-100`) | Anti-scam callout background above Contact CTA |
| Flood High / Destructive | `--flood-high`, `--destructive` | `oklch(0.577 0.245 27.325)` | `#DC2626` (`red-600`) | High flood-hazard GeoJSON fill/stroke, "Report Full" / destructive actions |

---

## 3. MapLibre Pin & Layer System

- **Default Price Pin:** Solid `#FFFFFF` pill, `1px solid #D4D4D8` (`zinc-300`), `#09090B` bold `tabular-nums` text (e.g., `₱3.5k`), `rounded-full`, tight drop shadow `0 1px 3px rgb(0 0 0 / 0.18)`.
- **Selected / Focused Pin:** Inverted solid `#09090B` pill with `#FFFFFF` text and `2px solid #059669` (`emerald-600`) outer ring, scaled `1.08` (`z-index` elevated).
- **Cluster Bubble:** Solid `#09090B` circle, `#FFFFFF` `tabular-nums` count, `2px solid #FFFFFF` border.
- **Flood-Hazard GeoJSON Overlay (Off by Default):**
  - Moderate hazard: fill `#F59E0B` at `0.22` opacity, stroke `#D97706` (`1px`).
  - High hazard: fill `#DC2626` at `0.26` opacity, stroke `#B91C1C` (`1px`).

---

## 4. Typography

- **Primary Font:** `Geist` (`--font-sans`) for all UI copy, prices, and map pins.
- **Monospace Font:** `Geist Mono` (`--font-mono`) only for `/manage/[token]` codes or technical metadata if needed.
- **Numeric Discipline:** Apply `tabular-nums` (`font-variant-numeric: tabular-nums`) on **all** prices (`₱3,500/mo`), pin labels (`₱3.5k`), kWh rates (`₱14.50/kWh`), and distances.
- **Scale:**
  - Drawer Price Hero: `text-2xl font-semibold tracking-tight tabular-nums` (`24px`)
  - Listing Title: `text-base font-semibold leading-snug` (`16px`)
  - Section Labels (Swiss-grid micro-headers): `text-xs font-medium uppercase tracking-wider text-muted-foreground` (`12px`)
  - Body / Utility Rows: `text-sm leading-normal` (`14px`)
  - Filter Chips / Badges: `text-xs font-medium` (`12px`)

---

## 5. Layout, Spacing & Surfaces

- **Swiss-Grid Precision:** Use `1px` borders (`border-border`) and clean `4px` / `8px` spacing increments (`gap-2`, `p-4`) to separate utility breakdown rows (Rent, Move-in, Electricity, Water, Wi-Fi, CR, Curfew) in a scannable 2-column grid.
- **Radii:** `--radius: 0.625rem` (`10px`) for cards/drawers; `rounded-full` for filter chips and map price pins.
- **Mobile-First Spatial Layout:**
  - Full-viewport MapLibre canvas (`h-dvh`) with floating top search/corridor bar + horizontally scrollable filter chip strip (solid `#FFFFFF`, `1px` border, zero blur).
  - **Thumb-Friendly Bottom Drawer (Mobile):** Opens from bottom on pin tap with clear drag handle, lazy-loaded WebP photo strip (max 3), structured utility grid, *"Verified X days ago"* emerald badge, amber anti-scam reminder directly above the full-width primary **Message Landlord** CTA, and subtle **Report Full** / **Claim/Update** footer actions.
  - **Side Panel (Desktop `>= md`):** `400px` fixed solid white panel with `1px` right/left hairline border so the map stays interactive alongside it.
- **Touch Targets:** Minimum `44px` height on all mobile interactive controls (chips, buttons, map zoom/flood toggle).
