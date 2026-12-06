import { z } from "zod";
import {
  genderPolicySchema,
  roomTypeSchema,
  type PublicListing,
} from "@/types/schemas";

export type RoomType = z.infer<typeof roomTypeSchema>;
export type GenderPolicy = z.infer<typeof genderPolicySchema>;
export type CorridorId = "roxas-obrero-bajada" | "matina-ecoland";

export const CORRIDOR_OPTIONS: ReadonlyArray<{
  id: CorridorId;
  label: string;
}> = [
  { id: "roxas-obrero-bajada", label: "Roxas–Obrero–Bajada" },
  { id: "matina-ecoland", label: "Matina–Ecoland" },
];

export interface ListingFilters {
  roomType: RoomType | "all";
  genderPolicy: GenderPolicy | "all";
  maxRentPhp: number | null;
  ownCrOnly: boolean;
  wifiOnly: boolean;
  noCurfewOnly: boolean;
}

export const DEFAULT_FILTERS: ListingFilters = {
  roomType: "all",
  genderPolicy: "all",
  maxRentPhp: null,
  ownCrOnly: false,
  wifiOnly: false,
  noCurfewOnly: false,
};

export function hasActiveFilters(filters: ListingFilters): boolean {
  return (
    filters.roomType !== "all" ||
    filters.genderPolicy !== "all" ||
    filters.maxRentPhp !== null ||
    filters.ownCrOnly ||
    filters.wifiOnly ||
    filters.noCurfewOnly
  );
}

export function filterListings(
  listings: PublicListing[],
  filters: ListingFilters
): PublicListing[] {
  return listings.filter((listing) => {
    if (filters.roomType !== "all" && listing.room_type !== filters.roomType) {
      return false;
    }
    if (
      filters.genderPolicy !== "all" &&
      listing.gender_policy !== filters.genderPolicy
    ) {
      return false;
    }
    if (
      filters.maxRentPhp !== null &&
      listing.monthly_rent_php > filters.maxRentPhp
    ) {
      return false;
    }
    if (filters.ownCrOnly && !listing.has_own_cr) {
      return false;
    }
    if (filters.wifiOnly && !listing.wifi_included) {
      return false;
    }
    if (filters.noCurfewOnly && listing.has_curfew) {
      return false;
    }
    return true;
  });
}

export function formatPinPrice(monthlyRentPhp: number): string {
  if (monthlyRentPhp < 1000) {
    return `₱${monthlyRentPhp}`;
  }
  const thousands = monthlyRentPhp / 1000;
  const formatted = Number.isInteger(thousands)
    ? String(thousands)
    : thousands.toFixed(1).replace(/\.0$/, "");
  return `₱${formatted}k`;
}
