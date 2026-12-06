# Plan: Slice 1 — Core Map Shell, Cached Listing Reads & Filter Chips

## 1. Goal
Build the core `/ (map)` experience: `"use cache"` server-side listing fetch wrapped in `<Suspense>`, dynamically imported MapLibre GL JS v6 canvas (OpenFreeMap tiles centered on **Roxas–Obrero–Bajada**) with high-contrast monochrome price pins (`₱3.5k`), and a floating solid-white filter chip bar using `startTransition`.

## 2. Files to Modify / Create
- `src/app/(map)/_lib/get-listings.ts` (create — `"use cache"` + `cacheTag('listings')` Supabase query)
- `src/app/(map)/_lib/filter-listings.ts` (create — pure filter helper, filter state types, and `formatPinPrice` helper)
- `src/app/(map)/_components/filter-bar.tsx` (create — `"use client"` floating corridor header + horizontally scrollable filter chips)
- `src/app/(map)/_components/map-shell.tsx` (create — `"use client"` MapLibre GL JS v6 canvas + OpenFreeMap tiles + price pill `Marker`s)
- `src/app/(map)/_components/map-workspace.tsx` (create — `"use client"` coordinator holding filter state + `selectedListingId`, deriving filtered listings during render, dynamically importing `map-shell.tsx` with `ssr: false`)
- `src/app/(map)/page.tsx` (modify — RSC entry wrapping cached `getVacantListings()` in `<Suspense>` with a lightweight solid skeleton)

## 3. Step-by-Step Changes

1. **Create `src/app/(map)/_lib/get-listings.ts`:**
   - Define `export async function getVacantListings(): Promise<PublicListing[]>`:
     - Add `"use cache"`, `cacheTag("listings")`, and `cacheLife("minutes")` (from `next/cache`).
     - Query `createPublicServerClient()` from `public.listings` where `status = 'vacant'` and `last_verified_at >= new Date(Date.now() - 21 * 86_400_000).toISOString()`, ordered by `last_verified_at desc`.
     - Return `data ?? []` (explicitly typed as `PublicListing[]`; throw on query error).

2. **Create `src/app/(map)/_lib/filter-listings.ts`:**
   - Export `ListingFilters` interface:
     - `roomType: RoomType | "all"`
     - `genderPolicy: GenderPolicy | "all"`
     - `maxRentPhp: number | null` (presets: `null`, `3500`, `5000`, `7000`)
     - `ownCrOnly: boolean`
     - `wifiOnly: boolean`
     - `noCurfewOnly: boolean`
   - Export `DEFAULT_FILTERS: ListingFilters`.
   - Export pure `filterListings(listings: PublicListing[], filters: ListingFilters): PublicListing[]` (single-pass `.filter()`).
   - Export `formatPinPrice(monthlyRentPhp: number): string` (e.g., `3500` → `"₱3.5k"`, `4000` → `"₱4k"`).

3. **Create `src/app/(map)/_components/filter-bar.tsx` (`"use client"`):**
   - Floating top bar styled strictly per `DESIGN.md`: solid `bg-card` (`#FFFFFF`), `1px` `border-border` (`zinc-200`), tight shadow (`shadow-sm`), **zero `backdrop-blur`**.
   - Header row: `AbangDVO` wordmark + `Roxas–Obrero–Bajada` corridor pill + live vacant count (`tabular-nums`, e.g., `"0 vacant"` / `"28 vacant"`).
   - Horizontally scrollable chip strip (`overflow-x-auto`) with `>= 44px` mobile touch targets:
     - Room Type toggle chips (`Bedspace`, `Solo`, `Pad`)
     - Budget cap chips (`≤ ₱3.5k`, `≤ ₱5k`)
     - Policy/amenity chips (`Female Only`, `Own CR`, `Wi-Fi`, `No Curfew`)
     - Reset chip (rendered with ternary `hasActiveFilters ? <Button ... /> : null`).
   - Active chip: `bg-primary text-primary-foreground border-primary`; inactive: `bg-card text-foreground border-border hover:bg-secondary`.

4. **Create `src/app/(map)/_components/map-shell.tsx` (`"use client"`):**
   - Import `"maplibre-gl/dist/maplibre-gl.css"` and use **named imports only** (`import { Map, Marker, NavigationControl } from "maplibre-gl"`) per MapLibre v6 ESM rules.
   - Store `Map` instance and active `Marker` array in `useRef` (never `useState`).
   - Initialize map centered on **Roxas–Obrero–Bajada** (`center: [125.6128, 7.0816]`, `zoom: 14.5`) using OpenFreeMap light vector style (`https://tiles.openfreemap.org/styles/positron`), adding `NavigationControl` in `bottom-right`.
   - Clean up via `map.remove()` on unmount.
   - Sync `listings` and `selectedListingId` to HTML price-pill `Marker`s (`formatPinPrice(l.monthly_rent_php)`):
     - Default pin: solid `#FFFFFF` pill, `1px solid #D4D4D8`, `#09090B` bold `tabular-nums`, `rounded-full`, `shadow-sm`.
     - Selected pin: inverted `#09090B` background, `#FFFFFF` text, `2px solid var(--verified)` (`#059669`) ring, `scale-108`, elevated `z-index`.
     - Clicking a pin calls `onSelectListing(listing.id)`.

5. **Create `src/app/(map)/_components/map-workspace.tsx` (`"use client"`):**
   - Dynamically import `./map-shell` with `next/dynamic(..., { ssr: false, loading: () => <MapSkeleton /> })`.
   - Hold `filters` (`DEFAULT_FILTERS`) and `selectedListingId` (`string | null`) in `useState`.
   - Wrap filter updates in `startTransition` (`useTransition`).
   - Derive `filteredListings = filterListings(initialListings, filters)` during render (no `useEffect`).
   - Render `<div className="relative h-dvh w-full overflow-hidden">` with `<MapShell />` full-bleed and `<FilterBar />` positioned cleanly at top (`safe-area-inset-top` aware).
   - When `initialListings.length === 0`, show a non-blocking solid-white empty-state pill at the bottom (`"No verified rooms pinned yet in Roxas–Obrero–Bajada."`) so the map remains interactive while seeding.

6. **Update `src/app/(map)/page.tsx`:**
   - Wrap an async child Server Component (`ListingsLoader`) in `<Suspense fallback={<MapPageSkeleton />}>`.
   - `ListingsLoader` awaits `getVacantListings()` and passes `initialListings` to `<MapWorkspace />`.

## 4. Edge Cases
- Verify `maplibre-gl` uses named imports only (no default import) and cleans up `map.remove()` on Fast Refresh without WebGL context leaks.
- Verify zero `backdrop-blur` or translucent backgrounds appear over the MapLibre canvas.
- Verify empty DB (`0` rows) renders the interactive OpenFreeMap canvas centered on Roxas–Obrero–Bajada plus the clean empty-state pill without crashing.
- Verify mobile viewport (`375px` width) has `>= 44px` tap targets on filter chips and no horizontal page overflow.
