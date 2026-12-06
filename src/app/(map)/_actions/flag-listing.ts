"use server";

import { createHash } from "node:crypto";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/redis";
import { createAdminClient } from "@/lib/supabase/admin";
import { flagListingSchema, type FlagListingInput } from "@/types/schemas";

export type FlagListingResult =
  | { ok: true; autoFlipped: boolean; duplicate?: boolean }
  | { ok: false; error: string };

export async function flagListingAction(
  input: FlagListingInput
): Promise<FlagListingResult> {
  const parsed = flagListingSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid report payload." };
  }

  const reqHeaders = await headers();
  const forwardedFor = reqHeaders
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const ip = forwardedFor || reqHeaders.get("x-real-ip")?.trim() || "unknown";
  const userAgent = reqHeaders.get("user-agent") ?? "unknown";
  const reporterHash = createHash("sha256")
    .update(`${ip}:${userAgent}`)
    .digest("hex");

  const { success } = await checkRateLimit("flag", reporterHash);
  if (!success) {
    return { ok: false, error: "Too many reports. Please try again later." };
  }

  const admin = createAdminClient();
  const { listing_id, reason } = parsed.data;

  const { error: insertError } = await admin.from("listing_flags").insert({
    listing_id,
    reason,
    reporter_hash: reporterHash,
  });

  if (insertError) {
    if (insertError.code === "23505") {
      return { ok: true, autoFlipped: false, duplicate: true };
    }
    return { ok: false, error: "Could not submit report. Please try again." };
  }

  if (reason === "full") {
    const { count, error: countError } = await admin
      .from("listing_flags")
      .select("id", { head: true, count: "exact" })
      .eq("listing_id", listing_id)
      .eq("reason", "full");

    if (countError) {
      return { ok: false, error: "Could not verify report count." };
    }

    const fullCount = count ?? 0;
    if (fullCount >= 2) {
      const { error: updateError } = await admin
        .from("listings")
        .update({ status: "likely_full" })
        .eq("id", listing_id)
        .eq("status", "vacant");

      if (!updateError) {
        updateTag("listings");
      }

      return { ok: true, autoFlipped: true };
    }
  }

  return { ok: true, autoFlipped: false };
}
