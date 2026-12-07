# Plan: Solid Two-Tier Materiality, Warm Paper/Obsidian Tokens & Map Toolbar Refactor

## 1. Goal
Upgrade AbangDVO's design system and map workspace from cool `zinc` / flat `1px`-bordered `impeccable` defaults to a warm paper/stone + warm obsidian dark-mode token system with **solid two-tier materiality** (zero `backdrop-blur` over the MapLibre canvas), Deep Pine (`#1F6E58` / `#34A885`) brand accent, concentric radii, `Inter` typography, damped motion, and a hierarchically structured floating map dock with a standalone bottom-left `Flood Zones` map-layer control.

## 2. Files to Modify / Create
- `DESIGN.md` (modify)
- `AGENTS.md` (modify)
- `src/app/globals.css` (modify)
- `src/app/layout.tsx` (modify)
- `src/app/(map)/_components/filter-bar.tsx` (modify)
- `src/app/(map)/_components/map-workspace.tsx` (modify)
- `skills-on-demand/house-design-system/SKILL.md` (modify if present; create/skip note if absent in workspace)
- Global `~/.gemini/` config/skills (audit & update only if any file hardcodes conflicting `light mode only`, `1px border`, or `impeccable` overrides that do not defer to per-repo `DESIGN.md`)

## 3. Step-by-Step Changes

1. **Rewrite `DESIGN.md` (Spatial / Map & Directory — Solid Two-Tier Materiality):**
   - Replace cool `zinc` neutrals with the warm paper & stone light scale (`--canvas: #FFFFFF`, `--surface: #F2F1EE`, `--stone: #E3E1DE`, `--ink: #141414`, `--ink-muted: #5C5A56`) and add warm obsidian dark-mode parity (`--canvas: #111110`, `--surface: #1C1B19`, `--stone: #2B2926`, `--ink: #F5F4F0`, `--ink-muted: #A39F98`).
   - Commit to **Deep Pine** (`#1F6E58` light / `#34A885` dark; subtle `#E6F2EE` / `#132E26`) as the single grounded brand accent for `--accent-brand`, `--verified`, active corridor indicators, and focus rings. Keep `+ Submit` CTA and active budget/room-type fills in solid `--ink` (`#141414` / `#F5F4F0`).
   - Define **Solid Two-Tier Materiality** (zero `backdrop-blur` over the MapLibre canvas):
     - **Tier 1 — Floating Map Overlays (`.surface-floating`):** 100% solid `bg-white` (`dark:bg-[#161513]`), hairline `ring-1 ring-black/[0.06]` (`dark:ring-white/[0.08]`), wide soft ambient shadow `shadow-[0_12px_32px_-8px_rgba(20,20,20,0.10)]`.
     - **Tier 2 — Flat Cards, Drawers & Sheets:** Borderless warm stone tonal layering (`--surface` on `--canvas`), zero `1px` structural borders.
   - Document concentric radius math (`--radius-shell: 1.25rem` / `20px` with `p-2` `8px` outer padding → `--radius-group: 0.75rem` / `12px` → `--radius-control: 0.5rem` / `8px`), `Inter` (`Inter Variable`) with `-0.025em` heading tracking, mandatory `tabular-nums` on prices/kWh/counts, and damped easing `cubic-bezier(0.22, 1, 0.36, 1)`.

2. **Update `src/app/globals.css` & `src/app/layout.tsx`:**
   - In `src/app/globals.css`:
     - Replace `:root` cool `zinc` tokens with warm paper/stone values and add `.dark` warm obsidian parity.
     - Add `--accent-brand`, `--verified`, `--verified-subtle`, `--radius-shell: 1.25rem`, `--radius-group: 0.75rem`, `--radius-control: 0.5rem`, `--tracking-heading: -0.025em`, `--ease-damped: cubic-bezier(0.22, 1, 0.36, 1)`, and `--duration-ui: 220ms`.
     - Remove unused `--chart-1..5` and `--sidebar-*` boilerplate tokens.
     - Add `.surface-floating` utility class (`bg-white dark:bg-[#161513] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-[0_12px_32px_-8px_rgba(20,20,20,0.10)]`).
     - Map `--font-sans` and `--font-heading` to `var(--font-inter)` in `@theme inline`.
   - In `src/app/layout.tsx`:
     - Swap `Geist` for `Inter` (`next/font/google`, `variable: "--font-inter"`, `subsets: ["latin"]`) while keeping `Geist_Mono` for `--font-geist-mono`.

3. **Refactor `src/app/(map)/_components/filter-bar.tsx`:**
   - Remove `showFloodZones` and `onToggleFloodZones` props and the `Flood Zones` button from `FilterBar`.
   - Style the outer `<header>` with `.surface-floating`, `rounded-[var(--radius-shell)]`, and `p-2` outer padding (no `border border-border` or `border-b`).
   - **Row 1 (Spatial Nav & Primary Action):** `AbangDVO` wordmark (`tracking-[-0.025em]`), corridor segmented control (`bg-surface rounded-full p-0.5`, active segment elevated `bg-canvas shadow-xs` with Deep Pine dot), quiet `tabular-nums` vacant count, subtle `Reset` button when active, ghost `Vote Area`, and solid `--ink` `+ Submit` pill.
   - **Row 2 (Hierarchical Filter Strip):**
     - **Room Type (`Bedspace`, `Solo`, `Pad`):** Tonal segmented group (`bg-surface p-0.5 rounded-[var(--radius-group)]`) with concentric `rounded-[calc(var(--radius-group)-2px)]` buttons; active state in solid `--ink` (`bg-primary text-primary-foreground`).
     - **Budget Caps (`≤ ₱3.5k`, `≤ ₱5k`):** Compact `tabular-nums` tonal pill group (`bg-surface` inactive, solid `--ink` active).
     - **Amenities (`Female Only`, `Own CR`, `Wi-Fi`, `No Curfew`):** Lower-weight borderless tonal toggles (`bg-transparent text-muted-foreground hover:bg-surface`; active `bg-surface text-foreground font-medium`).
   - Apply damped transitions (`transition-[background-color,color,box-shadow] duration-200 ease-[var(--ease-damped)]`) and preserve `>= 44px` mobile touch targets (`min-h-11 md:min-h-8`).

4. **Refactor `src/app/(map)/_components/map-workspace.tsx`:**
   - Remove `showFloodZones` and `onToggleFloodZones` from `<FilterBar />`.
   - Apply `.surface-floating` (replacing `border border-border bg-card shadow-*`) to the pin-picker bar, flood legend, and empty-state toast.
   - Add a standalone bottom-left map-layer stack (`fixed bottom-9 left-3 z-10 pb-[env(safe-area-inset-bottom)] flex flex-col items-start gap-2`) when `!isPickingLocation`:
     - Render the `Flood Zones` toggle button using `.surface-floating`, `min-h-11 md:min-h-9 rounded-full px-3.5 text-xs font-medium`, with a `Waves` icon and amber active indicator (`bg-flood-moderate-subtle ring-flood-moderate/50 text-foreground` when `showFloodZones` is true).
     - Stack the flood legend pill cleanly below the toggle when `showFloodZones` is active.

5. **Sync Repo `AGENTS.md`, `SKILL.md` & Global `~/.gemini/` Audit:**
   - In `AGENTS.md`: Keep the zero-glassmorphism-over-map rule; update the `## Design Guardrails` and `## Gotchas` bullets to reflect solid two-tier materiality (`.surface-floating` + borderless tonal layering) and warm obsidian dark-mode parity instead of light-mode-only / `1px border-border`.
   - If `skills-on-demand/house-design-system/SKILL.md` exists, update it to specify solid `.surface-floating` overlays instead of `backdrop-blur-xl`.
   - Audit `~/.gemini/` config and global skills for any hardcoded `light mode only`, `1px border`, or `impeccable` rules that override per-repo `DESIGN.md`, update them to defer to each repo's `DESIGN.md`, and report any modified global files.

## 4. Edge Cases
- Verify zero `backdrop-blur` classes exist on any map overlay in `filter-bar.tsx`, `map-workspace.tsx`, or `globals.css`.
- Verify mobile (`< md`) touch targets remain `>= 44px` (`min-h-11`) on room-type segments, budget pills, amenity toggles, and the standalone bottom-left `Flood Zones` button.
- Verify the bottom-left `Flood Zones` toggle + legend stack does not overlap MapLibre attribution or the empty-state toast on narrow mobile viewports (`375px` width).
- Verify concentric radius alignment: outer dock `rounded-[1.25rem]` (`20px`) with `p-2` (`8px`) around `rounded-[0.75rem]` (`12px`) inner groups.
- Verify light and `.dark` contrast for Deep Pine (`#1F6E58` / `#34A885`), `--ink` buttons, and amber/red flood states.
