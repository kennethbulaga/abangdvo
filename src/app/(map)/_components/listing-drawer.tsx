"use client";

import { useTransition } from "react";
import {
  AlertTriangle,
  ExternalLink,
  Flag,
  MapPin,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
import { SUPPORT_CONTACT_URL } from "@/lib/constants";
import type { PublicListing } from "@/types/schemas";
import { flagListingAction } from "../_actions/flag-listing";
import { useIsDesktop } from "../_lib/use-is-desktop";

interface ListingDrawerProps {
  listing: PublicListing | null;
  onClose: () => void;
}

const ROOM_TYPE_LABELS: Record<string, string> = {
  bedspace: "Bedspace",
  solo_room: "Solo Room",
  studio_pad: "Studio / Pad",
};

const GENDER_POLICY_LABELS: Record<string, string> = {
  any: "Any Gender",
  female_only: "Female Only",
  male_only: "Male Only",
};

const MOVE_IN_LABELS: Record<string, string> = {
  "1_month_advance_only": "1 mo advance only",
  "1_plus_1": "1 mo advance + 1 mo deposit",
  "1_plus_2": "1 mo advance + 2 mos deposit",
  negotiable: "Negotiable",
};

const ELECTRICITY_LABELS: Record<string, string> = {
  included: "Included",
  flat_share: "Flat share",
  sub_meter: "Sub-meter",
  direct_meter: "Direct meter",
};

const WATER_LABELS: Record<string, string> = {
  included: "Included",
  flat_per_head: "Flat per head",
  separate_meter: "Separate meter",
};

function formatVerifiedAgo(isoDate: string): string {
  const diffDays = Math.max(
    0,
    Math.floor((Date.now() - new Date(isoDate).getTime()) / 86_400_000)
  );
  if (diffDays === 0) {
    return "Verified today";
  }
  if (diffDays === 1) {
    return "Verified 1 day ago";
  }
  return `Verified ${diffDays} days ago`;
}

function ListingDrawerBody({
  listing,
  onClose,
}: {
  listing: PublicListing;
  onClose: () => void;
}) {
  const [isPending, startTransition] = useTransition();

  function handleReportFull() {
    startTransition(async () => {
      const result = await flagListingAction({
        listing_id: listing.id,
        reason: "full",
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      if (result.duplicate) {
        toast.info("Already reported as full from this device.");
        return;
      }

      if (result.autoFlipped) {
        toast.success("Marked as likely full after 2 reports.");
        onClose();
        return;
      }

      toast.success("Reported as full. Thanks for keeping the map accurate.");
    });
  }

  const electricityText =
    listing.electricity_setup === "sub_meter" &&
    listing.electricity_rate_kwh !== null
      ? `${ELECTRICITY_LABELS.sub_meter} (₱${listing.electricity_rate_kwh}/kWh)`
      : (ELECTRICITY_LABELS[listing.electricity_setup] ??
        listing.electricity_setup);

  const photos = listing.photo_urls.slice(0, 3);

  return (
    <div className="flex flex-col gap-4 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <span className="inline-flex items-center rounded-full bg-verified-subtle px-2.5 py-0.5 text-xs font-medium text-verified">
            {formatVerifiedAgo(listing.last_verified_at)}
          </span>
          <h2 className="text-lg font-semibold leading-snug tracking-tight text-foreground">
            {listing.title}
          </h2>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{listing.landmark_note}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close listing details"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-secondary cursor-pointer touch-manipulation"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          ₱{listing.monthly_rent_php.toLocaleString("en-PH")}
          <span className="text-sm font-normal text-muted-foreground">/mo</span>
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary">
            {ROOM_TYPE_LABELS[listing.room_type] ?? listing.room_type}
          </Badge>
          <Badge variant="outline">
            {GENDER_POLICY_LABELS[listing.gender_policy] ??
              listing.gender_policy}
          </Badge>
        </div>
      </div>

      {photos.length > 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {photos.map((url, index) => (
            <img
              key={url}
              src={url}
              alt={`${listing.title} photo ${index + 1}`}
              loading="lazy"
              decoding="async"
              className="aspect-4/3 w-full rounded-lg border border-border bg-secondary object-cover"
            />
          ))}
        </div>
      ) : null}

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-3 text-xs">
        <div>
          <dt className="text-muted-foreground">Move-in terms</dt>
          <dd className="mt-0.5 font-medium text-foreground">
            {MOVE_IN_LABELS[listing.move_in_terms] ?? listing.move_in_terms}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Electricity</dt>
          <dd className="mt-0.5 font-medium text-foreground tabular-nums">
            {electricityText}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Water</dt>
          <dd className="mt-0.5 font-medium text-foreground">
            {WATER_LABELS[listing.water_setup] ?? listing.water_setup}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Wi-Fi</dt>
          <dd className="mt-0.5 font-medium text-foreground">
            {listing.wifi_included ? "Included" : "Not included"}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Comfort room</dt>
          <dd className="mt-0.5 font-medium text-foreground">
            {listing.has_own_cr ? "Own CR" : "Shared CR"}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Curfew</dt>
          <dd className="mt-0.5 font-medium text-foreground">
            {listing.has_curfew
              ? (listing.curfew_time ?? "Has curfew")
              : "No curfew"}
          </dd>
        </div>
      </dl>

      <div
        role="note"
        className="flex items-start gap-2.5 rounded-lg border border-flood-moderate bg-flood-moderate-subtle p-3 text-xs leading-relaxed text-foreground"
      >
        <AlertTriangle
          className="mt-0.5 size-4 shrink-0 text-flood-moderate"
          aria-hidden="true"
        />
        <p>
          Inspect the room in person first. Never send GCash reservation fees
          before viewing.
        </p>
      </div>

      <a
        href={listing.contact_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Message Landlord
        <ExternalLink className="size-4" aria-hidden="true" />
      </a>

      <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
        <button
          type="button"
          disabled={isPending}
          onClick={handleReportFull}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-50 cursor-pointer touch-manipulation"
        >
          <Flag className="size-3.5" aria-hidden="true" />
          {isPending ? "Reporting..." : "Report Full"}
        </button>

        <a
          href={SUPPORT_CONTACT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center px-2 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Are you the owner? Claim/Update
        </a>
      </div>
    </div>
  );
}

export function ListingDrawer({ listing, onClose }: ListingDrawerProps) {
  const isDesktop = useIsDesktop();

  if (listing === null) {
    return null;
  }

  if (isDesktop) {
    return (
      <aside
        aria-label={listing.title}
        className="fixed top-0 right-0 bottom-0 z-20 flex w-[400px] flex-col overflow-y-auto border-l border-border bg-card shadow-md"
      >
        <ListingDrawerBody listing={listing} onClose={onClose} />
      </aside>
    );
  }

  return (
    <Drawer
      open={listing !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      showSwipeHandle
    >
      <DrawerContent className="max-h-[85dvh] bg-card border-border">
        <DrawerTitle className="sr-only">{listing.title}</DrawerTitle>
        <DrawerDescription className="sr-only">
          {listing.landmark_note}
        </DrawerDescription>
        <div className="overflow-y-auto">
          <ListingDrawerBody listing={listing} onClose={onClose} />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
