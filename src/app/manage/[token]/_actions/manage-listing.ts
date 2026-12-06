"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createListingSchema,
  updateListingStatusSchema,
  type UpdateListingStatusInput,
} from "@/types/schemas";

const updateListingDetailsSchema = createListingSchema
  .pick({
    monthly_rent_php: true,
    move_in_terms: true,
    electricity_setup: true,
    electricity_rate_kwh: true,
    water_setup: true,
    wifi_included: true,
    has_own_cr: true,
    has_curfew: true,
    curfew_time: true,
    contact_url: true,
  })
  .extend({
    token: z.uuid(),
  });

export type UpdateListingDetailsInput = z.infer<
  typeof updateListingDetailsSchema
>;

export type ToggleStatusResult =
  | { ok: true; status: "vacant" | "full"; lastVerifiedAt: string }
  | { ok: false; error: string };

export type UpdateDetailsResult =
  | { ok: true; lastVerifiedAt: string }
  | { ok: false; error: string };

async function resolveListingIdByToken(token: string): Promise<string | null> {
  const parsedToken = z.uuid().safeParse(token);
  if (!parsedToken.success) {
    return null;
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("listing_secrets")
    .select("listing_id")
    .eq("manage_token", parsedToken.data)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data.listing_id;
}

export async function toggleListingStatusAction(
  input: UpdateListingStatusInput
): Promise<ToggleStatusResult> {
  const parsed = updateListingStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid status update request." };
  }

  const listingId = await resolveListingIdByToken(parsed.data.token);
  if (!listingId) {
    return { ok: false, error: "Invalid or expired manage link." };
  }

  const nowIso = new Date().toISOString();
  const admin = createAdminClient();
  const { error } = await admin
    .from("listings")
    .update({
      status: parsed.data.status,
      last_verified_at: nowIso,
    })
    .eq("id", listingId);

  if (error) {
    return { ok: false, error: "Could not update status. Please try again." };
  }

  updateTag("listings");

  return {
    ok: true,
    status: parsed.data.status,
    lastVerifiedAt: nowIso,
  };
}

export async function updateListingDetailsAction(
  input: UpdateListingDetailsInput
): Promise<UpdateDetailsResult> {
  const parsed = updateListingDetailsSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      error: firstIssue?.message ?? "Please check the updated fields.",
    };
  }

  const listingId = await resolveListingIdByToken(parsed.data.token);
  if (!listingId) {
    return { ok: false, error: "Invalid or expired manage link." };
  }

  const nowIso = new Date().toISOString();
  const { token: _token, ...fields } = parsed.data;
  void _token;

  const admin = createAdminClient();
  const { error } = await admin
    .from("listings")
    .update({
      ...fields,
      electricity_rate_kwh:
        fields.electricity_setup === "sub_meter"
          ? (fields.electricity_rate_kwh ?? null)
          : null,
      curfew_time: fields.has_curfew ? (fields.curfew_time ?? null) : null,
      last_verified_at: nowIso,
    })
    .eq("id", listingId);

  if (error) {
    return { ok: false, error: "Could not save changes. Please try again." };
  }

  updateTag("listings");

  return {
    ok: true,
    lastVerifiedAt: nowIso,
  };
}
