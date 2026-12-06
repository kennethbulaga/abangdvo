"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { SUPPORT_CONTACT_URL } from "@/lib/constants";
import type { PublicListing } from "@/types/schemas";
import {
  toggleListingStatusAction,
  updateListingDetailsAction,
  type UpdateListingDetailsInput,
} from "../_actions/manage-listing";

interface ManageListingPanelProps {
  token: string;
  listing: PublicListing;
}

const MOVE_IN_LABELS: Record<string, string> = {
  "1_month_advance_only": "1 Month Advance Only",
  "1_plus_1": "1 Month Advance + 1 Deposit",
  "1_plus_2": "1 Month Advance + 2 Deposits",
  negotiable: "Negotiable",
};

const ELECTRICITY_LABELS: Record<string, string> = {
  included: "Included in Rent",
  flat_share: "Flat Monthly Share",
  sub_meter: "Sub-meter (per kWh)",
  direct_meter: "Direct Davao Light Meter",
};

const WATER_LABELS: Record<string, string> = {
  included: "Included in Rent",
  flat_per_head: "Flat Rate per Head",
  separate_meter: "Separate Water Meter",
};

const STATUS_LABELS: Record<string, string> = {
  vacant: "Vacant",
  likely_full: "Likely Full",
  full: "Full",
  pending: "Pending Review",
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

export function ManageListingPanel({
  token,
  listing,
}: ManageListingPanelProps) {
  const [status, setStatus] = useState<string>(listing.status);
  const [lastVerifiedAt, setLastVerifiedAt] = useState<string>(
    listing.last_verified_at
  );
  const [monthlyRentPhp, setMonthlyRentPhp] = useState(
    String(listing.monthly_rent_php)
  );
  const [moveInTerms, setMoveInTerms] = useState<
    UpdateListingDetailsInput["move_in_terms"]
  >(listing.move_in_terms as UpdateListingDetailsInput["move_in_terms"]);
  const [electricitySetup, setElectricitySetup] = useState<
    UpdateListingDetailsInput["electricity_setup"]
  >(
    listing.electricity_setup as UpdateListingDetailsInput["electricity_setup"]
  );
  const [electricityRateKwh, setElectricityRateKwh] = useState(
    listing.electricity_rate_kwh !== null
      ? String(listing.electricity_rate_kwh)
      : ""
  );
  const [waterSetup, setWaterSetup] = useState<
    UpdateListingDetailsInput["water_setup"]
  >(listing.water_setup as UpdateListingDetailsInput["water_setup"]);
  const [wifiIncluded, setWifiIncluded] = useState(listing.wifi_included);
  const [hasOwnCr, setHasOwnCr] = useState(listing.has_own_cr);
  const [hasCurfew, setHasCurfew] = useState(listing.has_curfew);
  const [curfewTime, setCurfewTime] = useState(listing.curfew_time ?? "");
  const [contactUrl, setContactUrl] = useState(listing.contact_url);

  const [isToggling, startToggleTransition] = useTransition();
  const [isSaving, startSaveTransition] = useTransition();

  function handleStatusToggle(nextStatus: "vacant" | "full") {
    startToggleTransition(async () => {
      const result = await toggleListingStatusAction({
        token,
        status: nextStatus,
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      setStatus(result.status);
      setLastVerifiedAt(result.lastVerifiedAt);
      toast.success(
        result.status === "vacant"
          ? "Marked as Vacant. Listing is live on the map for 21 days."
          : "Marked as Full. Pin removed from the public map."
      );
    });
  }

  function handleSaveDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedRate =
      electricitySetup === "sub_meter" && electricityRateKwh.trim()
        ? Number(electricityRateKwh.trim())
        : null;

    startSaveTransition(async () => {
      const result = await updateListingDetailsAction({
        token,
        monthly_rent_php: Number(monthlyRentPhp),
        move_in_terms: moveInTerms,
        electricity_setup: electricitySetup,
        electricity_rate_kwh: parsedRate,
        water_setup: waterSetup,
        wifi_included: wifiIncluded,
        has_own_cr: hasOwnCr,
        has_curfew: hasCurfew,
        curfew_time: hasCurfew && curfewTime.trim() ? curfewTime.trim() : null,
        contact_url: contactUrl,
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      setLastVerifiedAt(result.lastVerifiedAt);
      toast.success("Rates and details updated.");
    });
  }

  const isVacant = status === "vacant";

  return (
    <div className="mx-auto w-full max-w-lg space-y-4">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to AbangDVO Map
      </Link>

      <section className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm">
        <header className="space-y-2 border-b border-border pb-4">
          <div className="flex items-center justify-between gap-2">
            <span
              className={
                isVacant
                  ? "inline-flex items-center gap-1 rounded-full bg-verified-subtle px-2.5 py-0.5 text-xs font-medium text-verified"
                  : "inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
              }
            >
              {isVacant ? (
                <CheckCircle2 className="size-3" aria-hidden="true" />
              ) : null}
              {STATUS_LABELS[status] ?? status}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatVerifiedAgo(lastVerifiedAt)}
            </span>
          </div>

          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            {listing.title}
          </h1>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{listing.landmark_note}</span>
          </p>
        </header>

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            Room Availability (1-Tap Update)
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              disabled={isToggling}
              variant={isVacant ? "default" : "outline"}
              onClick={() => handleStatusToggle("vacant")}
              className="min-h-12 w-full text-xs font-medium"
            >
              Mark as Vacant (Naa pay bakante)
            </Button>
            <Button
              type="button"
              disabled={isToggling}
              variant={!isVacant ? "default" : "outline"}
              onClick={() => handleStatusToggle("full")}
              className="min-h-12 w-full text-xs font-medium"
            >
              Mark as Full (Naa nay nag-abang)
            </Button>
          </div>
        </div>

        <form
          onSubmit={handleSaveDetails}
          className="space-y-4 border-t border-border pt-4"
        >
          <h2 className="text-sm font-semibold text-foreground">
            Update Rent &amp; Utilities
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="manage-rent">
                Monthly Rent (Bulanang Abang)
              </Label>
              <Input
                id="manage-rent"
                type="number"
                required
                min={500}
                step={50}
                className="min-h-11 tabular-nums"
                value={monthlyRentPhp}
                onChange={(e) => setMonthlyRentPhp(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Move-in Terms</Label>
              <Select
                value={moveInTerms}
                onValueChange={(value) => {
                  if (value) {
                    setMoveInTerms(
                      value as UpdateListingDetailsInput["move_in_terms"]
                    );
                  }
                }}
              >
                <SelectTrigger className="min-h-11 w-full">
                  <SelectValue>{MOVE_IN_LABELS[moveInTerms]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1_month_advance_only">
                    1 Month Advance Only
                  </SelectItem>
                  <SelectItem value="1_plus_1">
                    1 Month Advance + 1 Deposit
                  </SelectItem>
                  <SelectItem value="1_plus_2">
                    1 Month Advance + 2 Deposits
                  </SelectItem>
                  <SelectItem value="negotiable">Negotiable</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Electricity Setup</Label>
              <Select
                value={electricitySetup}
                onValueChange={(value) => {
                  if (value) {
                    setElectricitySetup(
                      value as UpdateListingDetailsInput["electricity_setup"]
                    );
                  }
                }}
              >
                <SelectTrigger className="min-h-11 w-full">
                  <SelectValue>
                    {ELECTRICITY_LABELS[electricitySetup]}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="included">Included in Rent</SelectItem>
                  <SelectItem value="flat_share">Flat Monthly Share</SelectItem>
                  <SelectItem value="sub_meter">
                    Sub-meter (per kWh)
                  </SelectItem>
                  <SelectItem value="direct_meter">
                    Direct Davao Light Meter
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Water Setup</Label>
              <Select
                value={waterSetup}
                onValueChange={(value) => {
                  if (value) {
                    setWaterSetup(
                      value as UpdateListingDetailsInput["water_setup"]
                    );
                  }
                }}
              >
                <SelectTrigger className="min-h-11 w-full">
                  <SelectValue>{WATER_LABELS[waterSetup]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="included">Included in Rent</SelectItem>
                  <SelectItem value="flat_per_head">
                    Flat Rate per Head
                  </SelectItem>
                  <SelectItem value="separate_meter">
                    Separate Water Meter
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {electricitySetup === "sub_meter" ? (
            <div className="space-y-1.5">
              <Label htmlFor="manage-kwh">
                Sub-meter Rate (₱/kWh — Pila per kWh?)
              </Label>
              <Input
                id="manage-kwh"
                type="number"
                step="0.01"
                min={1}
                max={999.99}
                placeholder="e.g. 14.50"
                className="min-h-11 tabular-nums"
                value={electricityRateKwh}
                onChange={(e) => setElectricityRateKwh(e.target.value)}
              />
            </div>
          ) : null}

          <div className="grid grid-cols-3 gap-3 rounded-lg border border-border p-3">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="manage-wifi" className="text-xs">
                Wi-Fi
              </Label>
              <Switch
                id="manage-wifi"
                checked={wifiIncluded}
                onCheckedChange={setWifiIncluded}
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="manage-cr" className="text-xs">
                Own CR
              </Label>
              <Switch
                id="manage-cr"
                checked={hasOwnCr}
                onCheckedChange={setHasOwnCr}
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="manage-curfew" className="text-xs">
                Curfew
              </Label>
              <Switch
                id="manage-curfew"
                checked={hasCurfew}
                onCheckedChange={setHasCurfew}
              />
            </div>
          </div>

          {hasCurfew ? (
            <div className="space-y-1.5">
              <Label htmlFor="manage-curfew-time">Curfew Time</Label>
              <Input
                id="manage-curfew-time"
                maxLength={40}
                placeholder="e.g. 10:30 PM"
                className="min-h-11"
                value={curfewTime}
                onChange={(e) => setCurfewTime(e.target.value)}
              />
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="manage-contact">
              Facebook Page or Messenger Link
            </Label>
            <Input
              id="manage-contact"
              type="url"
              required
              className="min-h-11"
              value={contactUrl}
              onChange={(e) => setContactUrl(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            disabled={isSaving}
            className="min-h-12 w-full text-sm font-medium"
          >
            {isSaving ? "Saving changes..." : "Save Rate & Utility Updates"}
          </Button>
        </form>

        <footer className="border-t border-border pt-3 text-center">
          <a
            href={SUPPORT_CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Lost your edit link? Message us
          </a>
        </footer>
      </section>
    </div>
  );
}
