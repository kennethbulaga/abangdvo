import { readFileSync } from "node:fs";
import { extname, resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../src/types/database";
import { createListingSchema, type CreateListingInput } from "../src/types/schemas";

type SourceType = "owner_verified" | "public_listing" | "community";

interface ValidatedSeedRow {
  input: CreateListingInput;
  sourceType: SourceType;
}

function parseBoolean(value: unknown): boolean {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return normalized === "true" || normalized === "1" || normalized === "yes";
  }
  return false;
}

function parseOptionalNumber(value: unknown): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
  }
  return Number.NaN;
}

function parsePhotoUrls(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      return [];
    }
    return trimmed
      .split("|")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function parseSourceType(value: unknown): SourceType {
  if (
    value === "owner_verified" ||
    value === "public_listing" ||
    value === "community"
  ) {
    return value;
  }
  return "owner_verified";
}

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }

  fields.push(current.trim());
  return fields;
}

function parseCsv(content: string): Record<string, string>[] {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error("CSV must include a header row and at least one data row.");
  }

  const headers = parseCsvLine(lines[0]);
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const values = parseCsvLine(lines[i]);
    const record: Record<string, string> = {};
    for (let j = 0; j < headers.length; j += 1) {
      record[headers[j]] = values[j] ?? "";
    }
    rows.push(record);
  }

  return rows;
}

function validateRows(rawRows: Record<string, unknown>[]): ValidatedSeedRow[] {
  const validated: ValidatedSeedRow[] = [];

  for (let index = 0; index < rawRows.length; index += 1) {
    const row = rawRows[index];
    const rowNumber = index + 1;

    const electricitySetup =
      typeof row.electricity_setup === "string"
        ? row.electricity_setup.trim()
        : "";
    const hasCurfew = parseBoolean(row.has_curfew);
    const rawCurfewTime =
      typeof row.curfew_time === "string" ? row.curfew_time.trim() : "";

    const candidate = {
      title: typeof row.title === "string" ? row.title.trim() : "",
      corridor:
        typeof row.corridor === "string" && row.corridor.trim()
          ? row.corridor.trim()
          : "roxas-obrero-bajada",
      room_type: typeof row.room_type === "string" ? row.room_type.trim() : "",
      gender_policy:
        typeof row.gender_policy === "string" && row.gender_policy.trim()
          ? row.gender_policy.trim()
          : "any",
      monthly_rent_php: Number(row.monthly_rent_php),
      move_in_terms:
        typeof row.move_in_terms === "string" ? row.move_in_terms.trim() : "",
      electricity_setup: electricitySetup,
      electricity_rate_kwh:
        electricitySetup === "sub_meter"
          ? parseOptionalNumber(row.electricity_rate_kwh)
          : null,
      water_setup:
        typeof row.water_setup === "string" ? row.water_setup.trim() : "",
      wifi_included: parseBoolean(row.wifi_included),
      has_own_cr: parseBoolean(row.has_own_cr),
      has_curfew: hasCurfew,
      curfew_time: hasCurfew && rawCurfewTime ? rawCurfewTime : null,
      lat: Number(row.lat),
      lng: Number(row.lng),
      landmark_note:
        typeof row.landmark_note === "string" ? row.landmark_note.trim() : "",
      photo_urls: parsePhotoUrls(row.photo_urls),
      contact_url:
        typeof row.contact_url === "string" ? row.contact_url.trim() : "",
    };

    const parsed = createListingSchema.safeParse(candidate);
    if (!parsed.success) {
      const issues = parsed.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
      throw new Error(`Row ${rowNumber} failed validation: ${issues}`);
    }

    validated.push({
      input: parsed.data,
      sourceType: parseSourceType(row.source_type),
    });
  }

  return validated;
}

async function main() {
  const fileArg = process.argv[2];
  if (!fileArg) {
    console.error(
      "Usage: pnpm dlx tsx scripts/seed-listings.ts <path/to/listings.csv|json>"
    );
    process.exit(1);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !secretKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in environment."
    );
    process.exit(1);
  }

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");

  const fullPath = resolve(process.cwd(), fileArg);
  const rawContent = readFileSync(fullPath, "utf8");
  const ext = extname(fullPath).toLowerCase();

  let rawRows: Record<string, unknown>[];
  if (ext === ".json") {
    const parsedJson: unknown = JSON.parse(rawContent);
    if (!Array.isArray(parsedJson)) {
      throw new Error("JSON seed file must contain an array of listing objects.");
    }
    rawRows = parsedJson.filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null
    );
  } else if (ext === ".csv") {
    rawRows = parseCsv(rawContent);
  } else {
    throw new Error("Unsupported file format. Provide a .csv or .json file.");
  }

  const validatedRows = validateRows(rawRows);
  const admin = createClient<Database>(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const results: Array<{ title: string; manageUrl: string }> = [];

  for (const row of validatedRows) {
    const { data: inserted, error: insertError } = await admin
      .from("listings")
      .insert({
        ...row.input,
        status: "vacant",
        source_type: row.sourceType,
      })
      .select("id, title")
      .single();

    if (insertError || !inserted) {
      throw new Error(
        `Failed to insert "${row.input.title}": ${insertError?.message ?? "unknown error"}`
      );
    }

    const { data: secret, error: secretError } = await admin
      .from("listing_secrets")
      .insert({ listing_id: inserted.id })
      .select("manage_token")
      .single();

    if (secretError || !secret) {
      throw new Error(
        `Inserted "${inserted.title}" (${inserted.id}) but failed to create manage_token: ${secretError?.message ?? "unknown error"}`
      );
    }

    results.push({
      title: inserted.title,
      manageUrl: `${appUrl}/manage/${secret.manage_token}`,
    });
  }

  console.log(`\nSeeded ${results.length} listing(s):\n`);
  console.table(results);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
