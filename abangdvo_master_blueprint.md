# Davao Boarding House & Pad Vacancy Map — Master Blueprint (V1 Beta)

## 1. Product Vision & Strategic Positioning

### Core Goal

Ship a **viral, map-first local utility** for Davao City students and IT-BPM workers that serves as a flagship **MapLibre GL JS + Next.js 16** portfolio piece—with a clean path to monetize via featured listings once organic traffic is established.

### Why This Beats Facebook Groups & Competitors

* **Exact Location + Flood Hazard Context:** Replaces vague *"near Matina"* posts with exact MapLibre pins, walking/commute radius filters around major campuses/BPO hubs, and a toggleable **flood-hazard overlay** (using public Project NOAH / MGB GeoJSON data).

* **No "PM for Price" or Hidden Utility Traps:** Forces dealbreakers upfront into standardized tags: **monthly rent**, **move-in terms** (1+1, 1+2, advance only), **room type** (bedspace vs. solo room vs. studio), **gender policy** (Any / Female Only / Male Only), **electricity & water setup** (with optional sub-meter kWh rate), **Wi-Fi inclusion**, **own CR vs. shared**, and **curfew rules**.

* **Zero Zombie Listings (Anti-Rot Engine):** Every listing displays *"Verified X days ago"*. Unconfirmed pins auto-hide after 21–30 days, and a 1-tap **"I messaged them — it's full"** community flag automatically marks/hides taken rooms after 2 independent reports.

* **Real Supply Over Placeholder Polish:** V1 launches with **25–30 real, verifiable rooms** concentrated in **one dense corridor** (e.g., **Matina–Ecoland** or **Roxas–Obrero–Bajada**)—zero sample listings.

### Language & Copy Standard

* **English-First UI:** Keep all interface copy in clean, simple English (retaining standard local rental terms like *Bedspace*, *Own CR*, *Curfew*, *Sub-meter*) so both Davao locals and global recruiters can use the app effortlessly.
* **Optional Caretaker Hints:** Add short Bisaya helper labels *only* on the landlord submission form and `/manage/[token]` page (e.g., *"Mark as Full (Naa nay nag-abang)"*) if needed during onboarding.

## 2. V1 Scope (Strict MVP Boundaries)

### In Scope (Ship in 7 Days)

* **Interactive MapLibre GL JS Canvas:** Mobile-first map using lightweight OpenFreeMap vector tiles (optimized for prepaid mobile data), pin clustering, campus/BPO hub quick-jump & radius filter, and a toggleable flood-zone GeoJSON layer.

* **Standardized Filter Chips:** Price range, Room Type (Bedspace / Solo / Pad), Gender Policy (Any / Female Only / Male Only), Own CR, Wi-Fi Included, No Curfew, Flood-Safe Only.

* **Listing Detail Drawer:** Lazy-loaded compressed WebP photos (fetched only when the drawer opens; max 3/listing), transparent move-in & utility breakdown (electricity/water/Wi-Fi/curfew), *"Verified X days ago"* badge, a 1-line **anti-scam reminder** directly above the contact button (*"Never send a GCash reservation fee before viewing the room in person."*), direct outbound link to landlord's Messenger/FB page, **"Report Full"** button, and **"Are you the owner? Claim/Update"** link.

* **Zero-Account Owner Controls:** Passwordless Secret Manage Link (`/manage/[token]`) per listing allowing landlords to toggle **Vacant / Full**, edit rates/photos, and reset the 21-day freshness timer in 1 tap. Include a *"Lost your edit link? Message us"* fallback in the footer.

* **Community Submission & Expansion:** Frictionless *"Submit a Boarding House"* form (routed to `pending` for quick Supabase review; requires **Street / Nearest Landmark** text to catch bad pin drops; optional kWh input only shown when `sub_meter` is selected) and a **"Vote for Next Area"** button on the map header.

### Out of Scope for V1

* User accounts, login walls, or landlord dashboards.

* In-app chat or booking/payment gateways.

* Multi-unit parent/child building schemas (in V1, landlords with both bedspaces and solo rooms submit one pin per room type).

* City-wide coverage (lock V1 strictly to **1 corridor**).

## 3. 100% Online Seeding & Viral Launch Playbook

### Privacy & Compliance Rule (NPC Advisory 2026-01)

Do **not** blindly scrape and republish personal phone numbers or private photos from Facebook groups. Use permission-first outreach and public outbound links.

### Target Supply Before Launch: 25–30 Real Listings (1 Corridor)

* **Step 1 — Permission-First Messenger Sprint (20–25 pins):** DM 65–75 landlords/caretakers who posted in Davao boarding house FB groups within the last 7 days in your target corridor:

  > *"Hi po! I'm building a free interactive map of Davao boarding houses so students/workers can find rooms near [UM/AdDU/IT Park] without digging through old FB posts. Can I pin your listing for free? Just reply with the street/landmark and current rate, and I'll send you a link where you can mark it Full anytime."*

* **Step 2 — Public Named Dorm Index (5–8 pins):** Add established, named dorms already listed publicly on Google Maps or public FB pages. Store only public facts (name, coordinates, starting price, outbound link to their public page) plus a **"Claim this listing"** button.

* **Price Mix Target:** ~10 bedspaces (₱2,000–₱3,800), ~12 solo rooms (₱3,500–₱5,500), ~5–8 studios/pads (₱6,000+).

### Launch Strategy (Keep Private Until Ready)

* Do **not** post text-only "I'm building an app" callouts in FB rental groups beforehand.

* Launch with a **15-second POV mobile screen recording** (showing the MapLibre pins + flood-zone toggle) on **TikTok** and **`r/davao`**, framed explicitly as:

  > **"V1 Beta: [Corridor] Boarding House Map — 30 real, verifiable spots (zero sample listings) with flood-zone overlay & transparent utility rates."**

## 4. Supabase Database Schema (Lean V1)

```sql
-- 1. Core Listings Table (Publicly readable via RLS when status = 'vacant')
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  corridor text not null, -- e.g., 'matina-ecoland'
  room_type text not null check (room_type in ('bedspace', 'solo_room', 'studio_pad')),
  gender_policy text not null default 'any' check (
    gender_policy in ('any', 'female_only', 'male_only')
  ),
  monthly_rent_php integer not null check (monthly_rent_php > 0),
  move_in_terms text not null check (
    move_in_terms in ('1_month_advance_only', '1_plus_1', '1_plus_2', 'negotiable')
  ),
  electricity_setup text not null check (
    electricity_setup in ('included', 'flat_share', 'sub_meter', 'direct_meter')
  ),
  electricity_rate_kwh numeric(5,2) check (
    electricity_rate_kwh is null or electricity_rate_kwh > 0
  ), -- optional; UI only reveals when electricity_setup = 'sub_meter'
  water_setup text not null check (
    water_setup in ('included', 'flat_per_head', 'separate_meter')
  ),
  wifi_included boolean not null default false,
  has_own_cr boolean not null default false,
  has_curfew boolean not null default false,
  curfew_time text, -- e.g., '10:00 PM'
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  landmark_note text not null, -- required to sanity-check pin placement during moderation
  photo_urls text[] not null default '{}' check (cardinality(photo_urls) <= 3), -- max 3 WebP URLs in Supabase Storage
  contact_url text not null, -- FB page / Messenger link
  source_type text not null check (source_type in ('owner_verified', 'public_index', 'community')),
  status text not null default 'pending' check (status in ('pending', 'vacant', 'likely_full', 'full', 'expired')),
  last_verified_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 2. Isolated Secret Manage Tokens (RLS enabled, ZERO public SELECT policies)
create table public.listing_secrets (
  listing_id uuid primary key references public.listings(id) on delete cascade,
  manage_token uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);

-- 3. Crowdsourced "Taken / Scam" Flags
create table public.listing_flags (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  reason text not null check (reason in ('full', 'wrong_price', 'suspicious')),
  reporter_hash text not null, -- anonymized IP/fingerprint hash
  created_at timestamptz not null default now(),
  unique (listing_id, reporter_hash, reason)
);

-- 4. Next-Corridor Demand Votes
create table public.corridor_votes (
  id uuid primary key default gen_random_uuid(),
  corridor_name text not null,
  created_at timestamptz not null default now()
);

-- 5. Targeted Indexes
create index idx_listings_vacant_corridor
  on public.listings (corridor, last_verified_at desc)
  where status = 'vacant';

create index idx_listing_flags_full
  on public.listing_flags (listing_id)
  where reason = 'full';

create index idx_corridor_votes_name
  on public.corridor_votes (corridor_name);

-- 6. RLS & Privilege Hardening
alter table public.listings enable row level security;
alter table public.listing_secrets enable row level security;
alter table public.listing_flags enable row level security;
alter table public.corridor_votes enable row level security;

create policy "Public can read fresh vacant listings"
  on public.listings
  for select
  to anon
  using (status = 'vacant' and last_verified_at >= now() - interval '21 days');

revoke all on public.listing_secrets from anon, authenticated;
-- Keep zero public policies on listing_secrets, listing_flags, and corridor_votes;
-- all writes go through rate-limited Server Actions.
```

### Storage & API Keys

* **Storage Bucket (`listing-photos`):** Public read-only bucket accepting `image/webp` (`<= 150 KB`, max 3 per listing). Keep uploads server-authorized via Server Actions; if client-side Storage upsert is ever introduced later, it requires explicit `INSERT + SELECT + UPDATE` RLS policies on `storage.objects`.

* **API Keys:** Prefer modern publishable/secret keys (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`) with legacy key compatibility (`SUPABASE_SERVICE_ROLE_KEY`). Never expose secret/service-role keys in `NEXT_PUBLIC_*`.

### Anti-Rot & Security Logic

* **Query Filter:** Only display listings where `status = 'vacant'` AND `last_verified_at >= now() - interval '21 days'`.

* **Crowdsourced Auto-Flip:** Rate-limit flag submissions via Upstash Redis. When a listing receives `>= 2` distinct `'full'` flags in `listing_flags`, the Server Action automatically updates `listings.status = 'likely_full'` and calls `updateTag('listings')`.

* **Magic-Link Toggle:** `/manage/[token]` validates `manage_token` server-side against `listing_secrets` using `SUPABASE_SERVICE_ROLE_KEY`, lets the landlord flip `status` between `'vacant'` and `'full'` (or edit rates/photos), resets `last_verified_at = now()`, and calls `updateTag('listings')`.

## 5. 7-Day Ship Plan

* **Days 1–2 (Supply First):** Lock starting corridor. Run the 65–75 Messenger DM sprint + public dorm index until 25–30 real rows are ready in CSV.

* **Days 3–4 (Core MapLibre + DB):** Provision Supabase + Storage bucket, seed CSV, build `(map)/page.tsx` (RSC with `"use cache"`) + `map-shell.tsx` (MapLibre GL JS + OpenFreeMap tiles) + filter chips.

* **Day 5 (Flood Layer + Trust Controls):** Add flood-hazard GeoJSON overlay, `listing-drawer.tsx` (with anti-scam reminder + lazy-loaded photos), `report-full-button.tsx`, and community submission form with client-side WebP compression.

* **Day 6 (Magic-Link + Mobile Polish):** Build `/manage/[token]` status/edit route, add *"Lost your edit link?"* footer fallback, verify 21-day expiry query + `updateTag('listings')`, and polish mobile viewport UX.

* **Day 7 (Viral Launch):** Record 15-second mobile POV demo and launch on `r/davao` and TikTok.

# Project Rules & Agent Workflow

## Stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript (Strict), Tailwind CSS v4, MapLibre GL JS, Supabase (PostgreSQL + RLS + Storage), Upstash Redis, Zod, shadcn/ui.

## Skill Routing & Precedence

* **UI / Design (priority order):** `DESIGN.md` (always wins) → `ui-guardrails` (default for icons, tables, forms, overlays, states) → `shadcn` → `impeccable` (layout/UX audits) → load at most one narrow skill when needed (`emil-design-eng`, `mobile-native`).

* **Database / Backend:** `supabase`, `supabase-postgres-best-practices`.

* **Web / React / Workflow:** `modern-web-guidance`, `vercel-react-best-practices`, `ponytail`.

## Codebase Map

* `src/app/(map)/` — Main map RSC page, `_components/` (MapLibre shell, filters, drawer), `_actions/`, `_lib/`

* `src/app/manage/[token]/` — Passwordless landlord edit/status route, `_components/`, `_actions/`

* `src/components/ui/` — Shared shadcn/ui primitives only

* `src/lib/supabase/` — `server.ts`, `admin.ts` (service-role for `/manage/[token]`), `client.ts`

* `src/lib/redis.ts` — Upstash Redis rate limiter for flags & submissions

* `src/types/` — Generated Supabase DB types & shared Zod schemas

## Architecture Standards

* **Colocation:** Group by route/feature. Place route-specific UI, Server Actions, and helpers in `_components/`, `_actions/`, and `_lib/` next to the route. Never dump everything into a global `components/` folder.

* **Bundle Size:** Dynamically import `map-shell.tsx` (`next/dynamic` with `ssr: false`), fetch flood-hazard GeoJSON conditionally only when the Flood-Zone toggle is enabled, and avoid barrel `index.ts` re-exports in `_components/`.

* **Server-First & Async Reads:** Default to React Server Components (`async`/`await` directly against Supabase) and parallelize independent server reads with `Promise.all()`. Never fetch initial data with `useEffect`/`useState`. Keep all fields for the 25–30 V1 listings in the initial `"use cache"` payload (lazy-loading actual photo `<img>` requests on drawer open, with a V2 scale trigger to split slim pin vs. detail fetches at 200+ listings).

* **Next.js 16 Caching:** Use `"use cache"` with `cacheLife`/`cacheTag('listings')` for shared public listing reads—never mix with `unstable_cache` or `export const revalidate`. Wrap cached/dynamic reads in `<Suspense>`. Call `updateTag('listings')` in Server Actions (`flag-listing`, `update-status`) for immediate read-your-writes invalidation.

* **Mutations & Security (V1 Passwordless Model):** Perform DB writes via Server Actions, validate every payload with Zod, and rate-limit public mutations with Upstash Redis. Public reads rely on Supabase RLS. `/manage/[token]` verifies `manage_token` server-side against `listing_secrets` using `SUPABASE_SECRET_KEY` (or legacy `SUPABASE_SERVICE_ROLE_KEY`) before mutating (no Supabase Auth in V1).

* **Client Boundaries & Re-render Hygiene:** Add `"use client"` only for interactivity, browser APIs (MapLibre GL JS, canvas WebP compression), or local UI state, pushed as far down the tree as possible. Keep MapLibre `Map` instances and transient viewport/hover state in `useRef` (never `useState`), derive filtered listings during render (no `useEffect` syncing) with filter chip updates wrapped in `startTransition`, use `useTransition` for Server Action loading states, and use ternary (`cond ? <X /> : null`) instead of `&&` for conditional rendering.

* **Strict TypeScript:** No `any`. Explicitly type props, Server Action payloads/returns, and Supabase query shapes. Favor SRP, KISS, and DRY.

* **Styling:** Use Tailwind CSS v4 and shadcn/ui. Extract repeated or multi-variant utility strings into `cva` wrapper components instead of inline class bloat.

## Agent Workflow

### When Planning (`/plan` or asked to plan)

* Do NOT edit application code.

* Read `## Codebase Map`, `## Gotchas`, and `.agent/lessons.md` before designing.

* Write or append a token-lean blueprint to `./PLAN.md` with only:

  1. **Goal** (1–2 sentences)

  2. **Files to Modify / Create** (exact paths)

  3. **Step-by-Step Changes** (numbered, concrete, key types/signatures)

  4. **Edge Cases** (manual checks only — do NOT include test, lint, typecheck, or build commands; the user verifies manually)

### When Implementing (`@PLAN.md`)

* Follow `./PLAN.md` strictly; do not refactor unrelated code.

* Do NOT run test, lint, typecheck, or build commands unless explicitly requested.

* If a fix fails twice, STOP and report the exact error instead of looping.

* **Supabase Migrations (Hosted-Only V1):** Review finalized SQL first → apply via Supabase MCP `apply_migration` → run MCP `get_advisors` to verify RLS/indexes/security → generate `src/types/database.ts` via MCP `generate_typescript_types`.

### When Asked to Log "Aha" Moments (`log aha`)

* Capture only non-obvious, repeatable traps (RLS quirks, cache leaks, build traps). Skip routine fixes. If none, reply "None" and edit nothing.

* **Short repo-wide rule (max 25 words):** Propose a 1-line imperative bullet for `## Gotchas`.

* **Complex root cause:** Propose a compact entry (`Title / Symptom / Root Cause / Fix`) for `.agent/lessons.md`, plus a 1-line pointer under `## Gotchas` if needed.

* Always show the proposed edit for approval before writing.

## Gotchas

* Never import `maplibre-gl` in Server Components; isolate it in a `"use client"` component with proper `map.remove()` cleanup.

* Never expose `listing_secrets` or `manage_token` to the browser; validate tokens only in Server Components/Actions via `SUPABASE_SERVICE_ROLE_KEY`.

* Compress photo uploads client-side to WebP (<150 KB, max 3/listing), lazy-load only when the drawer opens, and render with `<img>` or `<Image unoptimized>`.

* Always call `updateTag('listings')` after status toggles or auto-flips so cached map reads reflect changes immediately.

* Never use deprecated `auth.role()` in RLS policies; always use `TO anon` / `TO authenticated`.

* Never load flood-hazard GeoJSON on initial page load; fetch it conditionally when the flood layer toggle is enabled.

* Never store MapLibre `Map` instances or viewport state in `useState`; keep them in `useRef`.