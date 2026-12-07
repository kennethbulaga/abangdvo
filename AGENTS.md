<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Sources of Truth

* `PRODUCT.md` — Product scope, Roxas–Obrero–Bajada & Matina–Ecoland V1 corridor lock, and launch rules.
* `DESIGN.md` — Visual world, `oklch` tokens, and hard UI bans (always wins for UI).
* `abangdvo_master_blueprint.md` — Supabase schema/RLS, security logic, and feature spec.

## Stack

Next.js 16 (`cacheComponents: true`, App Router, Turbopack), React 19, Strict TypeScript, Tailwind CSS v4, MapLibre GL JS v6 (`^6.21.0`), Supabase (PostgreSQL + RLS + Storage), Upstash Redis, Zod v4, shadcn/ui (`base-nova`).

## Skill Routing & Precedence

* **UI / Design:** `DESIGN.md` (always wins) → `ui-guardrails` → `shadcn` → `impeccable` (`Operate` mode) → load at most one narrow skill when needed (`emil-design-eng`, `mobile-native`).
* **MapLibre (`.agents/skills/`):** `maplibre-v6-migration`, `maplibre-source-wiring`, `maplibre-cartography`, `maplibre-tile-sources`, `maplibre-sprites-icons`.
* **Database / Backend:** `supabase`, `supabase-postgres-best-practices`.
* **Web / React / Workflow:** `modern-web-guidance`, `vercel-react-best-practices`, `ponytail`.
* **Copy / Launch:** `humanizer` (on-demand for empty states, helper copy, error messages, and launch posts).

## Design Guardrails (from DESIGN.md)

* **Solid Two-Tier Materiality (Light & Dark Parity):** Warm paper/stone light mode + warm obsidian dark mode (`DESIGN.md` always wins). Floating map overlays use `.surface-floating` (100% solid `bg-white` / `dark:bg-[#161513]`, hairline `ring-1`, soft ambient shadow); cards, drawers, and sheets use borderless `--surface` on `--canvas` tonal layering.
* **Hard bans:** Zero glassmorphism (`backdrop-blur`, translucent cards) over the MapLibre canvas; no luxury gradients or placeholder/sample listings.
* **Semantic colors:** Warm ink/paper base (`#141414`/`#FFFFFF` light, `#F5F4F0`/`#111110` dark), Deep Pine (`--accent-brand` / `--verified`: `#1F6E58` light, `#34A885` dark) exclusively for verified/active states and focus rings, amber (`--flood-moderate`) / red (`--flood-high`) exclusively for flood zones & warnings/destructive actions.
* **Typography & Touch:** `Inter` (`--font-inter`) with `-0.025em` heading tracking and `tabular-nums` on all PHP prices, kWh rates, and counts; `>= 44px` mobile touch targets.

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

* `maplibre-gl` v6 is ESM-only (no default export) — use named imports and consult `maplibre-v6-migration` before wiring workers/events.
* Never import `maplibre-gl` in Server Components; isolate it in a `"use client"` component with proper `map.remove()` cleanup.
* Never expose `listing_secrets` or `manage_token` to the browser; validate tokens only in Server Components/Actions via `SUPABASE_SERVICE_ROLE_KEY`.
* Compress photo uploads client-side to WebP (<150 KB, max 3/listing), lazy-load only when the drawer opens, and render with `<img>` or `<Image unoptimized>`.
* Always call `updateTag('listings')` after status toggles or auto-flips so cached map reads reflect changes immediately.
* Never use deprecated `auth.role()` in RLS policies; always use `TO anon` / `TO authenticated`.
* Never load flood-hazard GeoJSON on initial page load; fetch it conditionally when the flood layer toggle is enabled.
* Never store MapLibre `Map` instances or viewport state in `useState`; keep them in `useRef`.
* Call `setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString())` before `new Map()` in Turbopack/webpack, or tiles fail with a worker URL error.
* Always pass mapped label children to `<SelectValue>{LABELS[val]}</SelectValue>` in `base-nova` `<Select>`s, or triggers render raw enum slugs.
* Never use `backdrop-blur` on overlays or animate `height`/`filter` on drawers over MapLibre; use solid `bg-black/40` and GPU-only `transition-transform` with `[contain:layout_style_paint]`.
