# AbangDVO

Interactive boarding house, bedspace, solo room, and studio pad vacancy map for Davao City. Built for students and IT-BPM workers who want real, currently available rooms with upfront rent, utility terms, and flood-hazard context instead of unsearchable Facebook group posts.

Status: V1 Beta in active development, starting with the Roxas, Obrero, and Bajada corridor (AdDU, USEP, and Bajada BPO hubs).

## What it does

- Displays verified vacant rooms on a MapLibre GL JS v6 canvas using OpenFreeMap vector tiles.
- Filters listings by room type (bedspace, solo room, studio pad), monthly budget, gender policy, own CR, Wi-Fi, and curfew rules.
- Toggles a public flood-hazard GeoJSON overlay on demand so mobile data stays light on initial load.
- Shows upfront move-in terms, electricity and water setup (including optional sub-meter kWh rates), lazy-loaded WebP photos, and a reminder not to send GCash reservation fees before viewing a room in person.
- Hides stale listings automatically after 21 days without verification and flips listings to `likely_full` after two independent community reports.
- Gives landlords a passwordless manage link (`/manage/[token]`) to toggle between vacant and full or update rates without creating an account.

## Tech stack

- Next.js 16 (App Router, `cacheComponents`, Turbopack) and React 19
- Strict TypeScript and Zod v4
- Tailwind CSS v4 and shadcn/ui (`base-nova`)
- MapLibre GL JS v6 and OpenFreeMap vector tiles
- Supabase (PostgreSQL, Row Level Security, Storage)
- Upstash Redis (sliding-window rate limiting for flags and submissions)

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

Upstash Redis keys are optional during local development. When unset, rate limiting logs a one-time warning and allows requests through.

3. Start the dev server:

```bash
pnpm dev
```

Open `http://localhost:3000`.

## Project docs

- `abangdvo_master_blueprint.md` covers the V1 product scope, seeding rules, and Postgres schema.
- `DESIGN.md` defines the color tokens, MapLibre pin styles, and mobile drawer rules.
- `PRODUCT.md` records the product constraints and target corridor.
- `AGENTS.md` holds coding and workflow instructions for AI coding assistants.
