"use server";

import { checkRateLimit } from "@/lib/redis";
import { createAdminClient } from "@/lib/supabase/admin";
import { corridorVoteSchema, type CorridorVoteInput } from "@/types/schemas";
import { getReporterHash } from "../_lib/reporter-hash";

export type VoteCorridorResult = { ok: true } | { ok: false; error: string };

export async function voteCorridorAction(
  input: CorridorVoteInput
): Promise<VoteCorridorResult> {
  const parsed = corridorVoteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please enter a valid area name." };
  }

  const reporterHash = await getReporterHash();
  const { success } = await checkRateLimit("flag", reporterHash);
  if (!success) {
    return { ok: false, error: "Too many votes. Please try again later." };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("corridor_votes").insert({
    corridor_name: parsed.data.corridor_name,
  });

  if (error) {
    return { ok: false, error: "Could not record vote. Please try again." };
  }

  return { ok: true };
}
