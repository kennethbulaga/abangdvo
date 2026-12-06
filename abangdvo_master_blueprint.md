# Davao boarding house and pad vacancy map (V1 blueprint)

## 1. Product scope and positioning

AbangDVO is a map-first local utility for Davao City students and IT-BPM workers looking for vacant boarding houses, bedspaces, solo rooms, and studio pads.

The app addresses three recurring problems with local Facebook rental groups:

- Exact locations and flood context replace vague "near Bajada" posts. Each listing has a verified MapLibre pin, campus and BPO proximity filters, and a toggleable flood-hazard overlay using public Project NOAH / MGB GeoJSON data.
- Upfront terms replace "PM for price" posts. Every listing shows monthly rent, move-in terms (1+1, 1+2, advance only), room type, gender policy, electricity and water setup (with optional sub-meter kWh rate), Wi-Fi inclusion, own CR vs. shared CR, and curfew rules.
- Freshness checks prevent stale pins. Listings show when they were last verified, hide automatically after 21 days without confirmation, and flip to `likely_full` after two independent "I messaged them, it's full" reports.

V1 launches with 25 to 30 real, verifiable rooms concentrated in two corridors (Roxas–Obrero–Bajada and Matina–Ecoland) with zero sample listings.

### Language and copy standard

Interface copy stays in plain English while keeping familiar local rental terms (`Bedspace`, `Own CR`, `Curfew`, `Sub-meter`). Short Bisaya helper labels are allowed on the landlord submission form and `/manage/[token]` page (for example, `Mark as Full (Naa nay nag-abang)`).

## 2. V1 boundaries

### In scope

- Mobile-first MapLibre GL JS v6 canvas using OpenFreeMap vector tiles, pin clustering, quick-jump filters around campuses and BPO hubs, and a toggleable flood-zone GeoJSON layer.
- Filter chips for price range, room type, gender policy, own CR, Wi-Fi included, no curfew, and flood-safe only.
- Listing detail drawer with lazy-loaded WebP photos (fetched only when the drawer opens, max 3 per listing), utility and move-in breakdown, freshness badge, a one-line anti-scam reminder above the contact button ("Never send a GCash reservation fee before viewing the room in person."), outbound link to the landlord's Messenger or Facebook page, "Report Full" button, and an owner claim link.
- Passwordless owner controls at `/manage/[token]` so landlords can toggle vacant or full, edit rates or photos, and reset the 21-day freshness timer in one tap, plus a "Lost your edit link? Message us" fallback in the footer.
- Community submission form (routed to `pending` for moderation; requires a street or nearest landmark note to sanity-check pin placement; reveals the kWh input only when `sub_meter` is selected) and a "Vote for Next Area" button.

### Out of scope for V1

- User accounts, login walls, or landlord dashboards.
- In-app chat, booking, or payment gateways.
- Multi-unit parent/child building schemas (landlords with both bedspaces and solo rooms submit one pin per room type).
- City-wide coverage. V1 stays locked to the Roxas–Obrero–Bajada and Matina–Ecoland corridors.

## 3. Seeding and launch plan

### Privacy rule (NPC Advisory 2026-01)

Do not scrape or republish personal phone numbers or private photos from Facebook groups. Use permission-first outreach and public outbound links.

### Target supply before launch (25 to 30 real listings)

1. Permission-first Messenger outreach (20 to 25 pins): message landlords and caretakers who posted in Davao boarding house Facebook groups within the last 7 days in the target corridor and ask permission to pin their listing with a free manage link.
2. Public named dorm index (5 to 8 pins): add established, named dorms already listed publicly on Google Maps or public Facebook pages, storing only public facts (name, coordinates, starting price, outbound page link) with a "Claim this listing" button.
3. Target price mix: roughly 10 bedspaces (₱2,000 to ₱3,800), 12 solo rooms (₱3,500 to ₱5,500), and 5 to 8 studios or pads (₱6,000+).

### Launch format

Wait until the map has 25 to 30 real pins before posting publicly. Launch with a short mobile screen recording showing the pins and flood-zone toggle on TikTok and `r/davao`.

## 4. Supabase database schema (V1)

```sql
-- 1. Core Listings Table (Publicly readable via RLS when status = 'vacant')
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  corridor text not null, -- e.g., 'roxas-obrero-bajada'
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

### Storage and API keys

The `listing-photos` bucket is public read-only and accepts `image/webp` files up to 150 KB (max 3 per listing). Uploads stay server-authorized through Server Actions. If client-side Storage upserts are added later, they require explicit `INSERT`, `SELECT`, and `UPDATE` RLS policies on `storage.objects`.

Use Supabase's publishable and secret keys (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY`). Never expose secret or service-role keys in `NEXT_PUBLIC_*` variables.

### Freshness and security logic

- Public queries only return listings where `status = 'vacant'` and `last_verified_at >= now() - interval '21 days'`.
- Flag submissions are rate-limited via Upstash Redis. When a listing receives at least 2 distinct `'full'` flags in `listing_flags`, the Server Action sets `listings.status = 'likely_full'` and calls `updateTag('listings')`.
- `/manage/[token]` validates `manage_token` server-side against `listing_secrets` using `SUPABASE_SECRET_KEY`, allows flipping `status` between `'vacant'` and `'full'` (or editing rates and photos), resets `last_verified_at = now()`, and calls `updateTag('listings')`.

For coding standards, skill routing, and workflow rules, see `AGENTS.md`.
