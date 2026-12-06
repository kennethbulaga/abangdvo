"use server";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { checkRateLimit } from "@/lib/redis";
import { createAdminClient } from "@/lib/supabase/admin";
import { createListingSchema } from "@/types/schemas";
import { getReporterHash } from "../_lib/reporter-hash";

const v1CorridorSchema = z.enum(["roxas-obrero-bajada", "matina-ecoland"]);

export type SubmitListingResult = { ok: true } | { ok: false; error: string };

const MAX_PHOTOS = 3;
const MAX_PHOTO_BYTES = 153_600;

function getString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function getBoolean(formData: FormData, key: string): boolean {
  return formData.get(key) === "true";
}

function getOptionalNumber(formData: FormData, key: string): number | null {
  const raw = getString(formData, key).trim();
  if (!raw) {
    return null;
  }
  const num = Number(raw);
  return Number.isFinite(num) ? num : Number.NaN;
}

export async function submitListingAction(
  formData: FormData
): Promise<SubmitListingResult> {
  const reporterHash = await getReporterHash();
  const { success } = await checkRateLimit("submit", reporterHash);
  if (!success) {
    return {
      ok: false,
      error: "Too many submissions. Please try again in an hour.",
    };
  }

  const rawRate = getOptionalNumber(formData, "electricity_rate_kwh");
  const electricitySetup = getString(formData, "electricity_setup");
  const hasCurfew = getBoolean(formData, "has_curfew");
  const rawCurfewTime = getString(formData, "curfew_time").trim();

  const rawCorridor = v1CorridorSchema.safeParse(
    getString(formData, "corridor")
  );
  if (!rawCorridor.success) {
    return { ok: false, error: "Please select a valid V1 corridor." };
  }

  const parsed = createListingSchema.safeParse({
    title: getString(formData, "title"),
    corridor: rawCorridor.data,
    room_type: getString(formData, "room_type"),
    gender_policy: getString(formData, "gender_policy") || "any",
    monthly_rent_php: Number(getString(formData, "monthly_rent_php")),
    move_in_terms: getString(formData, "move_in_terms"),
    electricity_setup: electricitySetup,
    electricity_rate_kwh:
      electricitySetup === "sub_meter" ? rawRate : null,
    water_setup: getString(formData, "water_setup"),
    wifi_included: getBoolean(formData, "wifi_included"),
    has_own_cr: getBoolean(formData, "has_own_cr"),
    has_curfew: hasCurfew,
    curfew_time: hasCurfew && rawCurfewTime ? rawCurfewTime : null,
    lat: Number(getString(formData, "lat")),
    lng: Number(getString(formData, "lng")),
    landmark_note: getString(formData, "landmark_note"),
    photo_urls: [],
    contact_url: getString(formData, "contact_url"),
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      error: firstIssue?.message ?? "Please check the form fields.",
    };
  }

  const photoFiles = formData
    .getAll("photos")
    .filter(
      (entry): entry is File => entry instanceof File && entry.size > 0
    );

  if (photoFiles.length > MAX_PHOTOS) {
    return { ok: false, error: "You can upload up to 3 photos only." };
  }

  for (const file of photoFiles) {
    if (file.type !== "image/webp") {
      return {
        ok: false,
        error: "Photos must be compressed to WebP before uploading.",
      };
    }
    if (file.size > MAX_PHOTO_BYTES) {
      return {
        ok: false,
        error: "Each photo must be 150 KB or smaller.",
      };
    }
  }

  const admin = createAdminClient();
  const uploadedUrls: string[] = [];

  for (const file of photoFiles) {
    const objectPath = `community/${randomUUID()}.webp`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await admin.storage
      .from("listing-photos")
      .upload(objectPath, arrayBuffer, {
        contentType: "image/webp",
        upsert: false,
      });

    if (uploadError) {
      return {
        ok: false,
        error: "Photo upload failed. Please try again.",
      };
    }

    const { data: publicUrlData } = admin.storage
      .from("listing-photos")
      .getPublicUrl(objectPath);

    uploadedUrls.push(publicUrlData.publicUrl);
  }

  const { data: inserted, error: insertError } = await admin
    .from("listings")
    .insert({
      ...parsed.data,
      photo_urls: uploadedUrls,
      status: "pending",
      source_type: "community",
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    return {
      ok: false,
      error: "Could not save listing. Please try again.",
    };
  }

  const { error: secretError } = await admin.from("listing_secrets").insert({
    listing_id: inserted.id,
  });

  if (secretError) {
    return {
      ok: false,
      error: "Listing saved, but manage secret creation failed.",
    };
  }

  return { ok: true };
}
