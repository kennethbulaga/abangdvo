"use client";

import { useEffect, useState, useTransition } from "react";
import { Crosshair, ImagePlus, MapPin, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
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
import { submitListingAction } from "../_actions/submit-listing";
import { compressImageToWebP } from "../_lib/compress-webp";
import { CORRIDOR_OPTIONS, type CorridorId } from "../_lib/filter-listings";
import { useIsDesktop } from "../_lib/use-is-desktop";
import type { PickedCoords } from "./map-shell";

interface SubmitListingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeCorridor: CorridorId;
  pinnedCoords: PickedCoords | null;
  onSetPinnedCoords: (coords: PickedCoords | null) => void;
  onStartPickOnMap: () => void;
  onFlyTo: (coords: PickedCoords) => void;
}

const CORRIDOR_DEFAULT_COORDS: Record<CorridorId, PickedCoords> = {
  "roxas-obrero-bajada": { lat: 7.0816, lng: 125.6128 },
  "matina-ecoland": { lat: 7.0555, lng: 125.5875 },
};
const CORRIDOR_LABELS: Record<CorridorId, string> = {
  "roxas-obrero-bajada": "Roxas–Obrero–Bajada",
  "matina-ecoland": "Matina–Ecoland",
};
const MAX_PHOTOS = 3;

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

export function SubmitListingDialog({
  open,
  onOpenChange,
  activeCorridor,
  pinnedCoords,
  onSetPinnedCoords,
  onStartPickOnMap,
  onFlyTo,
}: SubmitListingDialogProps) {
  const isDesktop = useIsDesktop();
  const [corridor, setCorridor] = useState<CorridorId>(activeCorridor);
  const [title, setTitle] = useState("");
  const [roomType, setRoomType] = useState("bedspace");
  const [genderPolicy, setGenderPolicy] = useState("any");
  const [monthlyRentPhp, setMonthlyRentPhp] = useState("");
  const [moveInTerms, setMoveInTerms] = useState("1_plus_1");
  const [electricitySetup, setElectricitySetup] = useState("included");
  const [electricityRateKwh, setElectricityRateKwh] = useState("");
  const [waterSetup, setWaterSetup] = useState("included");
  const [wifiIncluded, setWifiIncluded] = useState(false);
  const [hasOwnCr, setHasOwnCr] = useState(false);
  const [hasCurfew, setHasCurfew] = useState(false);
  const [curfewTime, setCurfewTime] = useState("");
  const [landmarkNote, setLandmarkNote] = useState("");
  const [contactUrl, setContactUrl] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setCorridor(activeCorridor);
  }, [activeCorridor]);

  function resetForm() {
    setCorridor(activeCorridor);
    setTitle("");
    setRoomType("bedspace");
    setGenderPolicy("any");
    setMonthlyRentPhp("");
    setMoveInTerms("1_plus_1");
    setElectricitySetup("included");
    setElectricityRateKwh("");
    setWaterSetup("included");
    setWifiIncluded(false);
    setHasOwnCr(false);
    setHasCurfew(false);
    setCurfewTime("");
    setLandmarkNote("");
    setContactUrl("");
    setPhotos([]);
    onSetPinnedCoords(null);
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      toast.error(
        "Couldn't detect your location. Tap 'Pick on Map' instead."
      );
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: PickedCoords = {
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        };
        onSetPinnedCoords(coords);
        onFlyTo(coords);
        setIsLocating(false);
        toast.success("Location pinned from GPS.");
      },
      () => {
        setIsLocating(false);
        toast.error(
          "Couldn't detect your location. Tap 'Pick on Map' instead."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handlePhotoChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (selected.length === 0) {
      return;
    }

    if (photos.length + selected.length > MAX_PHOTOS) {
      toast.error("You can attach up to 3 photos only.");
      return;
    }

    setIsCompressing(true);
    try {
      const compressed: File[] = [];
      for (const file of selected) {
        const webpFile = await compressImageToWebP(file);
        compressed.push(webpFile);
      }
      setPhotos((prev) => [...prev, ...compressed].slice(0, MAX_PHOTOS));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to process photo."
      );
    } finally {
      setIsCompressing(false);
    }
  }

  function handleRemovePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const coords = pinnedCoords ?? CORRIDOR_DEFAULT_COORDS[corridor];
    const formData = new FormData();
    formData.set("corridor", corridor);
    formData.set("title", title);
    formData.set("room_type", roomType);
    formData.set("gender_policy", genderPolicy);
    formData.set("monthly_rent_php", monthlyRentPhp);
    formData.set("move_in_terms", moveInTerms);
    formData.set("electricity_setup", electricitySetup);
    if (electricitySetup === "sub_meter" && electricityRateKwh.trim()) {
      formData.set("electricity_rate_kwh", electricityRateKwh.trim());
    }
    formData.set("water_setup", waterSetup);
    formData.set("wifi_included", String(wifiIncluded));
    formData.set("has_own_cr", String(hasOwnCr));
    formData.set("has_curfew", String(hasCurfew));
    if (hasCurfew && curfewTime.trim()) {
      formData.set("curfew_time", curfewTime.trim());
    }
    formData.set("landmark_note", landmarkNote);
    formData.set("contact_url", contactUrl);
    formData.set("lat", String(coords.lat));
    formData.set("lng", String(coords.lng));
    for (const file of photos) {
      formData.append("photos", file);
    }

    startTransition(async () => {
      const result = await submitListingAction(formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Submitted for review! We'll verify and pin it shortly.");
      resetForm();
      onOpenChange(false);
    });
  }

  const formBody = (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Corridor</Label>
        <Select
          value={corridor}
          onValueChange={(value) => {
            if (value) setCorridor(value as CorridorId);
          }}
        >
          <SelectTrigger className="min-h-11 w-full">
            <SelectValue>{CORRIDOR_LABELS[corridor]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {CORRIDOR_OPTIONS.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="submit-title">Listing Title</Label>
        <Input
          id="submit-title"
          required
          minLength={3}
          maxLength={120}
          placeholder="e.g. Jacinto St. Female Bedspace"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Room Type</Label>
          <Select
            value={roomType}
            onValueChange={(value) => {
              if (value) setRoomType(value);
            }}
          >
            <SelectTrigger className="min-h-11 w-full">
              <SelectValue>{ROOM_TYPE_LABELS[roomType]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bedspace">Bedspace</SelectItem>
              <SelectItem value="solo_room">Solo Room</SelectItem>
              <SelectItem value="studio_pad">Studio / Pad</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Gender Policy</Label>
          <Select
            value={genderPolicy}
            onValueChange={(value) => {
              if (value) setGenderPolicy(value);
            }}
          >
            <SelectTrigger className="min-h-11 w-full">
              <SelectValue>{GENDER_POLICY_LABELS[genderPolicy]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any Gender</SelectItem>
              <SelectItem value="female_only">Female Only</SelectItem>
              <SelectItem value="male_only">Male Only</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="submit-rent">
            Monthly Rent (Bulanang Abang)
          </Label>
          <Input
            id="submit-rent"
            type="number"
            required
            min={500}
            step={50}
            placeholder="3500"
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
              if (value) setMoveInTerms(value);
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
              if (value) setElectricitySetup(value);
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
              <SelectItem value="sub_meter">Sub-meter (per kWh)</SelectItem>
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
              if (value) setWaterSetup(value);
            }}
          >
            <SelectTrigger className="min-h-11 w-full">
              <SelectValue>{WATER_LABELS[waterSetup]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="included">Included in Rent</SelectItem>
              <SelectItem value="flat_per_head">Flat Rate per Head</SelectItem>
              <SelectItem value="separate_meter">
                Separate Water Meter
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {electricitySetup === "sub_meter" ? (
        <div className="space-y-1.5">
          <Label htmlFor="submit-kwh">
            Sub-meter Rate (₱/kWh — Pila per kWh?)
          </Label>
          <Input
            id="submit-kwh"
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
          <Label htmlFor="submit-wifi" className="text-xs">
            Wi-Fi
          </Label>
          <Switch
            id="submit-wifi"
            checked={wifiIncluded}
            onCheckedChange={setWifiIncluded}
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="submit-cr" className="text-xs">
            Own CR
          </Label>
          <Switch
            id="submit-cr"
            checked={hasOwnCr}
            onCheckedChange={setHasOwnCr}
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="submit-curfew" className="text-xs">
            Curfew
          </Label>
          <Switch
            id="submit-curfew"
            checked={hasCurfew}
            onCheckedChange={setHasCurfew}
          />
        </div>
      </div>

      {hasCurfew ? (
        <div className="space-y-1.5">
          <Label htmlFor="submit-curfew-time">Curfew Time</Label>
          <Input
            id="submit-curfew-time"
            maxLength={40}
            placeholder="e.g. 10:30 PM"
            className="min-h-11"
            value={curfewTime}
            onChange={(e) => setCurfewTime(e.target.value)}
          />
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="submit-landmark">
          Street / Nearest Landmark (Duol nga Landmark)
        </Label>
        <Input
          id="submit-landmark"
          required
          minLength={3}
          maxLength={200}
          placeholder="e.g. 2 min walk from AdDU Jacinto Gate"
          className="min-h-11"
          value={landmarkNote}
          onChange={(e) => setLandmarkNote(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="submit-contact">Facebook Page or Messenger Link</Label>
        <Input
          id="submit-contact"
          type="url"
          required
          placeholder="https://m.me/username"
          className="min-h-11"
          value={contactUrl}
          onChange={(e) => setContactUrl(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label>Pin Location (Optional)</Label>
          {pinnedCoords !== null ? (
            <span className="inline-flex items-center rounded-full bg-verified-subtle px-2.5 py-0.5 text-xs font-medium text-verified">
              Location pinned
            </span>
          ) : null}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isLocating}
            onClick={handleUseMyLocation}
            className="min-h-11 gap-1.5 text-xs font-medium"
          >
            <Crosshair className="size-3.5" aria-hidden="true" />
            {isLocating ? "Locating..." : "Use My Location"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onStartPickOnMap}
            className="min-h-11 gap-1.5 text-xs font-medium"
          >
            <MapPin className="size-3.5" aria-hidden="true" />
            Pick on Map
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="submit-photos">Photos (Up to 3)</Label>
        <label
          htmlFor="submit-photos"
          className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-secondary/40 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
        >
          <ImagePlus className="size-4" aria-hidden="true" />
          {isCompressing
            ? "Processing photos..."
            : `Add Photos (${photos.length}/${MAX_PHOTOS})`}
          <input
            id="submit-photos"
            type="file"
            accept="image/*"
            multiple
            disabled={isCompressing || photos.length >= MAX_PHOTOS}
            onChange={handlePhotoChange}
            className="sr-only"
          />
        </label>

        {photos.length > 0 ? (
          <ul className="space-y-1.5">
            {photos.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs"
              >
                <span className="truncate font-medium text-foreground">
                  {file.name}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant="secondary" className="tabular-nums">
                    {Math.ceil(file.size / 1024)} KB
                  </Badge>
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(index)}
                    aria-label={`Remove ${file.name}`}
                    className="inline-flex size-8 items-center justify-center rounded text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="flex justify-end gap-2 border-t border-border pt-3">
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isPending || isCompressing}
          className="min-h-11"
        >
          {isPending ? "Submitting..." : "Submit for Review"}
        </Button>
      </div>
    </form>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto border border-border bg-card sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Submit a Boarding House</DialogTitle>
            <DialogDescription>
              Share a vacant room in Roxas–Obrero–Bajada or Matina–Ecoland.
              Submissions are reviewed before pinning.
            </DialogDescription>
          </DialogHeader>
          {formBody}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="max-h-[90dvh] border-border bg-card">
        <DrawerHeader className="text-left">
          <DrawerTitle>Submit a Boarding House</DrawerTitle>
          <DrawerDescription>
            Share a vacant room in Roxas–Obrero–Bajada or Matina–Ecoland.
            Submissions are reviewed before pinning.
          </DrawerDescription>
        </DrawerHeader>
        <div className="overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {formBody}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
