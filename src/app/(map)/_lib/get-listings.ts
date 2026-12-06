import { cacheLife, cacheTag } from "next/cache";
import { createPublicServerClient } from "@/lib/supabase/server";
import type { PublicListing } from "@/types/schemas";

const VERIFIED_WINDOW_MS = 21 * 86_400_000;

export async function getVacantListings(): Promise<PublicListing[]> {
  "use cache";
  cacheTag("listings");
  cacheLife("minutes");

  const supabase = createPublicServerClient();
  const cutoffIso = new Date(Date.now() - VERIFIED_WINDOW_MS).toISOString();

  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("status", "vacant")
    .gte("last_verified_at", cutoffIso)
    .order("last_verified_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load vacant listings: ${error.message}`);
  }

  return (data ?? []) satisfies PublicListing[];
}
