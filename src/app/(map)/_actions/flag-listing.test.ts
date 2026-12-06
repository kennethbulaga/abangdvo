import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  headers: vi.fn(),
  updateTag: vi.fn(),
  checkRateLimit: vi.fn(),
  insertFlag: vi.fn(),
  countFlags: vi.fn(),
  updateListing: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: mocks.headers,
}));

vi.mock("next/cache", () => ({
  updateTag: mocks.updateTag,
}));

vi.mock("@/lib/redis", () => ({
  checkRateLimit: mocks.checkRateLimit,
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      if (table === "listing_flags") {
        return {
          insert: mocks.insertFlag,
          select: () => ({
            eq: () => ({
              eq: mocks.countFlags,
            }),
          }),
        };
      }
      if (table === "listings") {
        return {
          update: () => ({
            eq: () => ({
              eq: mocks.updateListing,
            }),
          }),
        };
      }
      throw new Error(`Unexpected table: ${table}`);
    },
  }),
}));

import { flagListingAction } from "./flag-listing";

const VALID_LISTING_ID = "11111111-1111-4111-8111-111111111111";

describe("flagListingAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.headers.mockResolvedValue(
      new Headers({
        "x-forwarded-for": "203.0.113.10",
        "user-agent": "Vitest/1.0",
      })
    );
    mocks.checkRateLimit.mockResolvedValue({ success: true });
    mocks.insertFlag.mockResolvedValue({ error: null });
    mocks.countFlags.mockResolvedValue({ count: 1, error: null });
    mocks.updateListing.mockResolvedValue({ error: null });
  });

  it("returns error on invalid payload without touching DB", async () => {
    const result = await flagListingAction({
      listing_id: "not-a-uuid",
      reason: "full",
    });

    expect(result).toEqual({ ok: false, error: "Invalid report payload." });
    expect(mocks.insertFlag).not.toHaveBeenCalled();
    expect(mocks.updateTag).not.toHaveBeenCalled();
  });

  it("returns error when rate limited", async () => {
    mocks.checkRateLimit.mockResolvedValueOnce({ success: false });

    const result = await flagListingAction({
      listing_id: VALID_LISTING_ID,
      reason: "full",
    });

    expect(result).toEqual({
      ok: false,
      error: "Too many reports. Please try again later.",
    });
    expect(mocks.insertFlag).not.toHaveBeenCalled();
  });

  it("handles duplicate 23505 flag without calling updateTag", async () => {
    mocks.insertFlag.mockResolvedValueOnce({ error: { code: "23505" } });

    const result = await flagListingAction({
      listing_id: VALID_LISTING_ID,
      reason: "full",
    });

    expect(result).toEqual({
      ok: true,
      autoFlipped: false,
      duplicate: true,
    });
    expect(mocks.updateTag).not.toHaveBeenCalled();
  });

  it("returns autoFlipped: false on 1st full flag without calling updateTag", async () => {
    mocks.countFlags.mockResolvedValueOnce({ count: 1, error: null });

    const result = await flagListingAction({
      listing_id: VALID_LISTING_ID,
      reason: "full",
    });

    expect(result).toEqual({ ok: true, autoFlipped: false });
    expect(mocks.updateListing).not.toHaveBeenCalled();
    expect(mocks.updateTag).not.toHaveBeenCalled();
  });

  it("flips listing to likely_full and calls updateTag on 2nd full flag", async () => {
    mocks.countFlags.mockResolvedValueOnce({ count: 2, error: null });

    const result = await flagListingAction({
      listing_id: VALID_LISTING_ID,
      reason: "full",
    });

    expect(result).toEqual({ ok: true, autoFlipped: true });
    expect(mocks.updateListing).toHaveBeenCalledTimes(1);
    expect(mocks.updateTag).toHaveBeenCalledWith("listings");
  });
});
