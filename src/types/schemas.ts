import { z } from "zod";
import type { Database } from "@/types/database";

export const roomTypeSchema = z.enum(["bedspace", "solo_room", "studio_pad"]);
export const genderPolicySchema = z.enum(["any", "female_only", "male_only"]);
export const moveInTermsSchema = z.enum([
  "1_month_advance_only",
  "1_plus_1",
  "1_plus_2",
  "negotiable",
]);
export const electricitySetupSchema = z.enum([
  "included",
  "flat_share",
  "sub_meter",
  "direct_meter",
]);
export const waterSetupSchema = z.enum([
  "included",
  "flat_per_head",
  "separate_meter",
]);
export const flagReasonSchema = z.enum(["full", "wrong_price", "suspicious"]);

const httpUrlSchema = z
  .url()
  .refine(
    (value) => value.startsWith("http://") || value.startsWith("https://"),
    { message: "URL must start with http:// or https://" }
  );

export const createListingSchema = z.object({
  title: z.string().trim().min(3).max(120),
  corridor: z.string().trim().min(2).max(80),
  room_type: roomTypeSchema,
  gender_policy: genderPolicySchema.default("any"),
  monthly_rent_php: z.number().int().positive(),
  move_in_terms: moveInTermsSchema,
  electricity_setup: electricitySetupSchema,
  electricity_rate_kwh: z.number().positive().max(999.99).nullable().optional(),
  water_setup: waterSetupSchema,
  wifi_included: z.boolean().default(false),
  has_own_cr: z.boolean().default(false),
  has_curfew: z.boolean().default(false),
  curfew_time: z.string().trim().max(40).nullable().optional(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  landmark_note: z.string().trim().min(3).max(200),
  photo_urls: z.array(httpUrlSchema).max(3).default([]),
  contact_url: httpUrlSchema,
});

export const flagListingSchema = z.object({
  listing_id: z.uuid(),
  reason: flagReasonSchema,
});

export const updateListingStatusSchema = z.object({
  token: z.uuid(),
  status: z.enum(["vacant", "full"]),
});

export const corridorVoteSchema = z.object({
  corridor_name: z.string().trim().min(1).max(80),
});

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type FlagListingInput = z.infer<typeof flagListingSchema>;
export type UpdateListingStatusInput = z.infer<typeof updateListingStatusSchema>;
export type CorridorVoteInput = z.infer<typeof corridorVoteSchema>;

export type PublicListing = Database["public"]["Tables"]["listings"]["Row"];
