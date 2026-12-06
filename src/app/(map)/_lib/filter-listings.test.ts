import { describe, expect, it } from "vitest";
import type { PublicListing } from "@/types/schemas";
import {
  DEFAULT_FILTERS,
  filterListings,
  formatPinPrice,
} from "./filter-listings";

function makeListing(overrides: Partial<PublicListing>): PublicListing {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    title: "Test Room",
    corridor: "roxas-obrero-bajada",
    room_type: "bedspace",
    gender_policy: "any",
    monthly_rent_php: 3500,
    move_in_terms: "1_plus_1",
    electricity_setup: "included",
    electricity_rate_kwh: null,
    water_setup: "included",
    wifi_included: false,
    has_own_cr: false,
    has_curfew: true,
    curfew_time: "10:00 PM",
    lat: 7.0816,
    lng: 125.6128,
    landmark_note: "Near AdDU",
    photo_urls: [],
    contact_url: "https://m.me/test",
    source_type: "owner_verified",
    status: "vacant",
    last_verified_at: "2026-12-01T00:00:00.000Z",
    created_at: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

const FIXTURES: PublicListing[] = [
  makeListing({
    id: "1",
    title: "Roxas Female Bedspace",
    room_type: "bedspace",
    gender_policy: "female_only",
    monthly_rent_php: 2500,
    has_own_cr: false,
    wifi_included: true,
    has_curfew: true,
  }),
  makeListing({
    id: "2",
    title: "Obrero Solo Room",
    room_type: "solo_room",
    gender_policy: "any",
    monthly_rent_php: 4500,
    has_own_cr: true,
    wifi_included: true,
    has_curfew: false,
    curfew_time: null,
  }),
  makeListing({
    id: "3",
    title: "Bajada Studio Pad",
    room_type: "studio_pad",
    gender_policy: "any",
    monthly_rent_php: 7000,
    has_own_cr: true,
    wifi_included: false,
    has_curfew: false,
    curfew_time: null,
  }),
  makeListing({
    id: "4",
    title: "Matina Male Bedspace",
    corridor: "matina-ecoland",
    room_type: "bedspace",
    gender_policy: "male_only",
    monthly_rent_php: 3000,
    has_own_cr: false,
    wifi_included: false,
    has_curfew: true,
  }),
];

describe("formatPinPrice", () => {
  it("formats thousands cleanly", () => {
    expect(formatPinPrice(2500)).toBe("₱2.5k");
    expect(formatPinPrice(3500)).toBe("₱3.5k");
    expect(formatPinPrice(4000)).toBe("₱4k");
    expect(formatPinPrice(10000)).toBe("₱10k");
  });

  it("formats amounts below 1000 without k suffix", () => {
    expect(formatPinPrice(850)).toBe("₱850");
  });
});

describe("filterListings", () => {
  it("returns all listings with DEFAULT_FILTERS", () => {
    expect(filterListings(FIXTURES, DEFAULT_FILTERS)).toHaveLength(4);
  });

  it("filters by roomType", () => {
    const result = filterListings(FIXTURES, {
      ...DEFAULT_FILTERS,
      roomType: "solo_room",
    });
    expect(result.map((l) => l.id)).toEqual(["2"]);
  });

  it("filters by genderPolicy", () => {
    const result = filterListings(FIXTURES, {
      ...DEFAULT_FILTERS,
      genderPolicy: "female_only",
    });
    expect(result.map((l) => l.id)).toEqual(["1"]);
  });

  it("filters by maxRentPhp", () => {
    const result = filterListings(FIXTURES, {
      ...DEFAULT_FILTERS,
      maxRentPhp: 3500,
    });
    expect(result.map((l) => l.id)).toEqual(["1", "4"]);
  });

  it("filters by ownCrOnly, wifiOnly, and noCurfewOnly", () => {
    expect(
      filterListings(FIXTURES, { ...DEFAULT_FILTERS, ownCrOnly: true }).map(
        (l) => l.id
      )
    ).toEqual(["2", "3"]);

    expect(
      filterListings(FIXTURES, { ...DEFAULT_FILTERS, wifiOnly: true }).map(
        (l) => l.id
      )
    ).toEqual(["1", "2"]);

    expect(
      filterListings(FIXTURES, { ...DEFAULT_FILTERS, noCurfewOnly: true }).map(
        (l) => l.id
      )
    ).toEqual(["2", "3"]);
  });

  it("returns exact intersection for combined filters and [] for impossible ones", () => {
    const combined = filterListings(FIXTURES, {
      roomType: "solo_room",
      genderPolicy: "any",
      maxRentPhp: 5000,
      ownCrOnly: true,
      wifiOnly: true,
      noCurfewOnly: true,
    });
    expect(combined.map((l) => l.id)).toEqual(["2"]);

    const impossible = filterListings(FIXTURES, {
      ...DEFAULT_FILTERS,
      genderPolicy: "female_only",
      ownCrOnly: true,
    });
    expect(impossible).toEqual([]);
  });
});
