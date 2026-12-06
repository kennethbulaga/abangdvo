import { describe, expect, it } from "vitest";
import {
  corridorVoteSchema,
  createListingSchema,
  flagListingSchema,
  updateListingStatusSchema,
} from "./schemas";

const VALID_UUID = "11111111-1111-4111-8111-111111111111";

const VALID_LISTING_INPUT = {
  title: "Jacinto Female Bedspace",
  corridor: "roxas-obrero-bajada",
  room_type: "bedspace" as const,
  gender_policy: "female_only" as const,
  monthly_rent_php: 3200,
  move_in_terms: "1_plus_1" as const,
  electricity_setup: "sub_meter" as const,
  electricity_rate_kwh: 14.5,
  water_setup: "included" as const,
  wifi_included: true,
  has_own_cr: false,
  has_curfew: true,
  curfew_time: "10:30 PM",
  lat: 7.0715,
  lng: 125.6122,
  landmark_note: "2 min walk from AdDU Jacinto Gate",
  photo_urls: ["https://example.com/1.webp"],
  contact_url: "https://m.me/jacintobh",
};

describe("createListingSchema", () => {
  it("accepts a valid listing payload", () => {
    const result = createListingSchema.safeParse(VALID_LISTING_INPUT);
    expect(result.success).toBe(true);
  });

  it("rejects non-positive monthly_rent_php", () => {
    expect(
      createListingSchema.safeParse({
        ...VALID_LISTING_INPUT,
        monthly_rent_php: 0,
      }).success
    ).toBe(false);
    expect(
      createListingSchema.safeParse({
        ...VALID_LISTING_INPUT,
        monthly_rent_php: -500,
      }).success
    ).toBe(false);
  });

  it("rejects more than 3 photo_urls", () => {
    const result = createListingSchema.safeParse({
      ...VALID_LISTING_INPUT,
      photo_urls: [
        "https://example.com/1.webp",
        "https://example.com/2.webp",
        "https://example.com/3.webp",
        "https://example.com/4.webp",
      ],
    });
    expect(result.success).toBe(false);
  });

  it("rejects non-http/https contact_url", () => {
    const result = createListingSchema.safeParse({
      ...VALID_LISTING_INPUT,
      contact_url: "javascript:alert(1)",
    });
    expect(result.success).toBe(false);
  });

  it("rejects out-of-range coordinates", () => {
    expect(
      createListingSchema.safeParse({ ...VALID_LISTING_INPUT, lat: 91 }).success
    ).toBe(false);
    expect(
      createListingSchema.safeParse({ ...VALID_LISTING_INPUT, lng: -181 })
        .success
    ).toBe(false);
  });

  it("rejects non-positive electricity_rate_kwh", () => {
    expect(
      createListingSchema.safeParse({
        ...VALID_LISTING_INPUT,
        electricity_rate_kwh: 0,
      }).success
    ).toBe(false);
  });
});

describe("flagListingSchema", () => {
  it("accepts valid UUID and reason", () => {
    expect(
      flagListingSchema.safeParse({ listing_id: VALID_UUID, reason: "full" })
        .success
    ).toBe(true);
  });

  it("rejects non-UUID listing_id and invalid reason", () => {
    expect(
      flagListingSchema.safeParse({ listing_id: "not-a-uuid", reason: "full" })
        .success
    ).toBe(false);
    expect(
      flagListingSchema.safeParse({ listing_id: VALID_UUID, reason: "spam" })
        .success
    ).toBe(false);
  });
});

describe("updateListingStatusSchema", () => {
  it("accepts valid UUID and vacant/full status", () => {
    expect(
      updateListingStatusSchema.safeParse({
        token: VALID_UUID,
        status: "vacant",
      }).success
    ).toBe(true);
    expect(
      updateListingStatusSchema.safeParse({
        token: VALID_UUID,
        status: "full",
      }).success
    ).toBe(true);
  });

  it("rejects pending status or non-UUID token", () => {
    expect(
      updateListingStatusSchema.safeParse({
        token: VALID_UUID,
        status: "pending",
      }).success
    ).toBe(false);
    expect(
      updateListingStatusSchema.safeParse({
        token: "bad-token",
        status: "vacant",
      }).success
    ).toBe(false);
  });
});

describe("corridorVoteSchema", () => {
  it("trims whitespace and rejects empty or > 80 char strings", () => {
    const valid = corridorVoteSchema.safeParse({
      corridor_name: "  Lanang–Sasa  ",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.corridor_name).toBe("Lanang–Sasa");
    }

    expect(corridorVoteSchema.safeParse({ corridor_name: "   " }).success).toBe(
      false
    );
    expect(
      corridorVoteSchema.safeParse({ corridor_name: "a".repeat(81) }).success
    ).toBe(false);
  });
});
