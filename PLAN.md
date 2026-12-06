# Plan: Sync `README.md` with Shipped V1 Implementation

## 1. Goal
Update `README.md` so it accurately reflects the completed V1 codebase: both launch corridors, real open data sources (OpenFreeMap, PSA/NAMRIA boundaries, Project NOAH 25-year flood contours), Vitest test suite, `dev:clear` script, and CSV seeding command, written in plain, humanized developer prose.

## 2. Files to Modify / Create
- `README.md` (modify)

## 3. Step-by-Step Changes

1. **Update V1 scope & features (`README.md`):**
   - Update status line to list both V1 corridors: **Roxas, Obrero, and Bajada** (AdDU, USEP, Bajada BPO hubs) and **Matina and Ecoland** (UM Matina, Matina IT Park, SM Ecoland).
   - Mention the two-corridor map switcher with official PSA/NAMRIA barangay boundaries (`public/data/corridors.geojson`), on-demand geolocation control, and the interactive **Pick on Map** / **Use My Location** pin selector in the community submission form.

2. **Add a concise `## Open data sources` section (`README.md`):**
   - Credit the three real public datasets used:
     - OpenFreeMap / OpenStreetMap vector basemap (`positron` style)
     - PSA / NAMRIA PSGC Davao City barangay boundaries (via `faeldon/philippines-json-maps`)
     - Project NOAH (UP RI) 25-year Davao del Sur flood hazard contours (clipped and simplified for mobile data)

3. **Update `## Tech stack` and `## Local development` (`README.md`):**
   - Add `Vitest` to the tech stack list.
   - Document the available commands:
     - `pnpm dev` (start dev server)
     - `pnpm run dev:clear` (clear `.next` cache and start dev server)
     - `pnpm test` (run unit and Server Action test suites)
     - `pnpm dlx tsx scripts/seed-listings.ts <path-to-csv>` (validate and seed real listings + print landlord `/manage/[token]` links)
   - Note optional `NEXT_PUBLIC_CONTACT_URL` alongside optional Upstash Redis keys in `.env.local`.

4. **Apply `humanizer` & `repo-readme-onboarding-ops` rules:**
   - Sentence-case headings, zero em/en dashes in prose, zero bold-labeled bullet walls, zero inflated marketing language, and no unsupported claims.

## 4. Edge Cases
- Verify every command and file path mentioned in `README.md` (`pnpm run dev:clear`, `pnpm test`, `scripts/seed-listings.ts`, `public/data/corridors.geojson`, `public/data/davao-flood-hazard.geojson`) exists and matches `package.json`.
