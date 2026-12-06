# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** Davao City university students (UM, AdDU, USEP) and IT-BPM workers looking for affordable rooms (₱2,000–₱6,000+/month) near campuses and BPO hubs, primarily on mid-range Android phones over prepaid mobile data.
- **Secondary:** Boarding house landlords and caretakers updating room availability via a zero-account secret manage link (`/manage/[token]`).

## Product Purpose

AbangDVO is a map-first local utility for finding real, currently vacant boarding houses, bedspaces, solo rooms, and studio pads in Davao City without digging through unsearchable Facebook group posts or falling for "PM for price" and reservation-fee scams. Success in V1 means shipping 25–30 real, verifiable listings in the **Roxas–Obrero–Bajada** (AdDU / USEP / Bajada BPOs) and **Matina–Ecoland** (UM / IT Park / SM Ecoland) corridors with transparent upfront pricing, utility terms, and flood-hazard context.

## Positioning

Unlike Facebook rental groups or generic listing boards, AbangDVO combines exact MapLibre pin locations, a toggleable public flood-hazard overlay (Project NOAH / MGB), mandatory upfront dealbreaker tags (rent, move-in terms, room type, gender policy, electricity/water setup, Wi-Fi, own CR, curfew), and an anti-rot freshness engine (21-day verification window + 2-report crowdsourced auto-flip to `likely_full`).

## Operating Context

- **Environment:** Frequently used outdoors or while commuting in Davao City on mid-range Android devices over prepaid mobile data; high sunlight legibility and low data/GPU overhead matter.
- **Core Flows:**
  1. Explore vacant pins on the MapLibre canvas, filter by dealbreakers, optionally toggle the flood-hazard overlay, tap a pin to open the listing drawer, and jump out to the landlord's Messenger/FB page.
  2. Flag taken/inaccurate listings in 1 tap (`Report Full`).
  3. Submit a boarding house (`pending` moderation) or vote for the next Davao corridor.
  4. Toggle `Vacant / Full` and refresh the 21-day timer via `/manage/[token]` (no login).

## Capabilities and Constraints

- **V1 Corridor Lock:** Strictly **Roxas–Obrero–Bajada** (AdDU / USEP / Bajada BPOs) and **Matina–Ecoland** (UM / IT Park / SM Ecoland) with 25–30 real, verifiable rooms and zero placeholder/sample listings.
- **Passwordless V1:** No user accounts, login walls, in-app chat, or payment gateways.
- **Language:** English-first UI retaining standard local rental terms (*Bedspace*, *Own CR*, *Curfew*, *Sub-meter*). Optional short Bisaya helper hints *only* on the submission form and `/manage/[token]`.
- **Trust & Privacy:** Permission-first outreach and public outbound links only (NPC Advisory 2026-01); 1-line anti-scam reminder directly above every contact CTA (*"Never send a GCash reservation fee before viewing the room in person."*).
- **Performance:** Lightweight OpenFreeMap vector tiles, lazy-loaded WebP photos (<150 KB, max 3/listing) fetched only when the drawer opens, and conditional flood GeoJSON loading.

## Brand Commitments

- **Name:** AbangDVO
- **Voice:** Direct, honest, practical, scam-aware—never salesy or luxury-branded.
- **Binding Aesthetic Direction:** Crisp Functional Utility (Airbnb Map meets Swiss-Grid Minimalism)—solid white surfaces, 1px hairline borders, zero glassmorphism over the map, high-contrast monochrome price pins, emerald exclusively for active/verified states, amber/red exclusively for flood zones and alerts.

## Evidence on Hand

- Product & technical architecture documented in `abangdvo_master_blueprint.md`.
- V1 supply (25–30 real Roxas–Obrero–Bajada and Matina–Ecoland listings) is being seeded via permission-first Messenger outreach and public named dorms; future UI work must never fabricate sample listings or testimonials.

## Product Principles

1. **Clarity over decoration:** Every pixel on the map and drawer earns its space by answering a renter's dealbreaker question faster.
2. **Real-device speed:** Optimize for mid-range Android GPUs, prepaid mobile data, and outdoor sunlight readability.
3. **Radical transparency:** Price, move-in terms, utilities, curfew, and freshness age are always upfront—never hidden behind "PM for price".
4. **Trust by default:** Anti-rot freshness, 1-tap community flags, and explicit anti-scam warnings protect renters from wasted trips and GCash scams.

## Accessibility & Inclusion

- High-contrast text and map pins readable in direct outdoor sunlight (WCAG AA minimum; AAA target for price pills and primary CTAs).
- Thumb-friendly mobile touch targets (`>= 44x44px`) on filter chips, map controls, and bottom drawer actions.
- Tabular numerals (`tabular-nums`) for all PHP prices, kWh rates, and distances.
