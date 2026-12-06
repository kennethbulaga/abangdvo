# AbangDVO

Interactive boarding house, bedspace, solo room, and studio pad vacancy map for Davao City. Built for students and IT-BPM workers who want real, currently available rooms with upfront rent, utility terms, and flood-hazard context instead of unsearchable Facebook group posts.

Status: V1 Beta covering two launch corridors: Roxas, Obrero, and Bajada (AdDU, USEP, and Bajada BPO hubs) and Matina and Ecoland (UM Matina, Matina IT Park, and SM Ecoland).

## What it does

- Displays verified vacant rooms on a MapLibre GL JS v6 canvas with a two-corridor switcher, official PSA/NAMRIA barangay boundaries (`public/data/corridors.geojson`), and an on-demand geolocation button.
- Filters listings by room type (bedspace, solo room, studio pad), monthly budget, gender policy, own CR, Wi-Fi, and curfew rules.
- Toggles a Project NOAH flood-hazard GeoJSON overlay (`public/data/davao-flood-hazard.geojson`) on demand so mobile data stays light on initial load.
- Shows upfront move-in terms, electricity and water setup (including optional sub-meter kWh rates), lazy-loaded WebP photos, and a reminder not to send GCash reservation fees before viewing a room in person.
- Accepts community room submissions with client-side WebP compression and an interactive Pick on Map or Use My Location pin selector, plus a demand vote dialog for the next Davao area.
- Hides stale listings automatically after 21 days without verification and flips listings to `likely_full` after two independent community reports.
- Gives landlords a passwordless manage link (`/manage/[token]`) to toggle between vacant and full or update rates without creating an account.

## Open data sources

- OpenFreeMap / OpenStreetMap vector basemap (`positron` style)
- PSA / NAMRIA PSGC Davao City barangay boundaries (via `faeldon/philippines-json-maps`)
- Project NOAH (UP RI) 25-year Davao del Sur flood hazard contours, clipped and simplified for mobile data

## Tech stack

- Next.js 16 (App Router, `cacheComponents`, Turbopack) and React 19
- Strict TypeScript and Zod v4
- Tailwind CSS v4 and shadcn/ui (`base-nova`)
- MapLibre GL JS v6 and OpenFreeMap vector tiles
- Supabase (PostgreSQL, Row Level Security, Storage)
- Upstash Redis (sliding-window rate limiting for flags and submissions)
- Vitest (unit and mocked Server Action tests)

## Local development

Prerequisites: Node.js 20+, `pnpm`, and a Supabase project.

1. Install dependencies:

```bash
pnpm install
```

2. Copy `.env.example` to `.env.local` and fill in your keys:

```bash
cp .env.example .env.local
```

Upstash Redis keys and `NEXT_PUBLIC_CONTACT_URL` are optional during local development. When Upstash keys are unset, rate limiting logs a one-time warning and allows requests through.

3. Start the dev server (or clear `.next` cache first):

```bash
pnpm dev
pnpm run dev:clear
```

Open `http://localhost:3000`.

4. Run the test suite:

```bash
pnpm test
```

5. Seed real listings from a CSV or JSON file and print each landlord's `/manage/[token]` link:

```bash
pnpm dlx tsx scripts/seed-listings.ts path/to/listings.csv
```

## Project docs

- `abangdvo_master_blueprint.md` covers the V1 product scope, seeding rules, and Postgres schema.
- `DESIGN.md` defines the color tokens, MapLibre pin styles, and mobile drawer rules.
- `PRODUCT.md` records the product constraints and target corridors.
- `AGENTS.md` holds coding and workflow instructions for AI coding assistants.
