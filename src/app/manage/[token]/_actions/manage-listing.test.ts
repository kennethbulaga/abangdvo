import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  updateTag: vi.fn(),
  lookupSecret: vi.fn(),
  updateListing: vi.fn(),
  captureUpdatePayload: vi.fn(),
}));

vi.mock("next/cache", () => ({
  updateTag: mocks.updateTag,
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      if (table === "listing_secrets") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: mocks.lookupSecret,
            }),
          }),
        };
      }
      if (table === "listings") {
        return {
          update: (payload: Record<string, unknown>) => {
            mocks.captureUpdatePayload(payload);
            return {
              eq: mocks.updateListing,
            };
          },
        };
      }
      throw new Error(`Unexpected table: ${table}`);
    },
  }),
}));

import {
  toggleListingStatusAction,
  updateListingDetailsAction,
} from "./manage-listing";

const VALID_TOKEN = "22222222-2222-4222-8222-222222222222";
const LISTING_ID = "33333333-3333-4333-8333-333333333333";

describe("manage-listing actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.lookupSecret.mockResolvedValue({
      data: { listing_id: LISTING_ID },
      error: null,
    });
    mocks.updateListing.mockResolvedValue({ error: null });
  });

  it("rejects non-UUID or unknown manage_token without calling updateTag", async () => {
    const nonUuid = await toggleListingStatusAction({
      token: "not-a-uuid",
      status: "full",
    });
    expect(nonUuid).toEqual({
      ok: false,
      error: "Invalid status update request.",
    });

    mocks.lookupSecret.mockResolvedValueOnce({ data: null, error: null });
    const unknownToken = await toggleListingStatusAction({
      token: VALID_TOKEN,
      status: "full",
    });
    expect(unknownToken).toEqual({
      ok: false,
      error: "Invalid or expired manage link.",
    });
    expect(mocks.updateTag).not.toHaveBeenCalled();
  });

  it("updates status and last_verified_at and calls updateTag on valid toggle", async () => {
    const result = await toggleListingStatusAction({
      token: VALID_TOKEN,
      status: "vacant",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("vacant");
      expect(typeof result.lastVerifiedAt).toBe("string");
    }
    expect(mocks.captureUpdatePayload).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "vacant",
        last_verified_at: expect.any(String),
      })
    );
    expect(mocks.updateListing).toHaveBeenCalledWith("id", LISTING_ID);
    expect(mocks.updateTag).toHaveBeenCalledWith("listings");
  });

  it("clears electricity_rate_kwh and curfew_time when disabled and calls updateTag", async () => {
    const result = await updateListingDetailsAction({
      token: VALID_TOKEN,
      monthly_rent_php: 4200,
      move_in_terms: "1_plus_1",
      electricity_setup: "included",
      electricity_rate_kwh: 15,
      water_setup: "included",
      wifi_included: true,
      has_own_cr: true,
      has_curfew: false,
      curfew_time: "10:00 PM",
      contact_url: "https://m.me/owner",
    });

    expect(result.ok).toBe(true);
    expect(mocks.captureUpdatePayload).toHaveBeenCalledWith(
      expect.objectContaining({
        monthly_rent_php: 4200,
        electricity_setup: "included",
        electricity_rate_kwh: null,
        has_curfew: false,
        curfew_time: null,
        last_verified_at: expect.any(String),
      })
    );
    expect(mocks.updateListing).toHaveBeenCalledWith("id", LISTING_ID);
    expect(mocks.updateTag).toHaveBeenCalledWith("listings");
  });
});
