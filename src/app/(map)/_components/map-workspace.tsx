"use client";

import { cn } from "cn";
import { Waves } from "lucide-react";
import dynamic from "next/dynamic";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { PublicListing } from "@/types/schemas";
import {
  DEFAULT_FILTERS,
  filterListings,
  type CorridorId,
  type ListingFilters,
} from "../_lib/filter-listings";
import { FilterBar } from "./filter-bar";
import { ListingDrawer } from "./listing-drawer";
import type { PickedCoords } from "./map-shell";
import { SubmitListingDialog } from "./submit-listing-dialog";
import { VoteCorridorDialog } from "./vote-corridor-dialog";

function MapSkeleton() {
  return <div className="h-full w-full bg-secondary" aria-hidden="true" />;
}

const MapShell = dynamic(
  () => import("./map-shell").then((mod) => mod.MapShell),
  {
    ssr: false,
    loading: () => <MapSkeleton />,
  }
);

interface MapWorkspaceProps {
  initialListings: PublicListing[];
}

export function MapWorkspace({ initialListings }: MapWorkspaceProps) {
  const [filters, setFilters] = useState<ListingFilters>(DEFAULT_FILTERS);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(
    null
  );
  const [activeCorridor, setActiveCorridor] = useState<CorridorId>(
    "roxas-obrero-bajada"
  );
  const [showFloodZones, setShowFloodZones] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [voteOpen, setVoteOpen] = useState(false);
  const [isPickingLocation, setIsPickingLocation] = useState(false);
  const [pinnedCoords, setPinnedCoords] = useState<PickedCoords | null>(null);
  const [draftCoords, setDraftCoords] = useState<PickedCoords | null>(null);
  const [flyToCoords, setFlyToCoords] = useState<PickedCoords | null>(null);
  const [, startTransition] = useTransition();

  const filteredListings = filterListings(initialListings, filters);
  const selectedListing =
    filteredListings.find((listing) => listing.id === selectedListingId) ??
    null;

  function handleUpdateFilters(
    updater: (prev: ListingFilters) => ListingFilters
  ) {
    startTransition(() => {
      setFilters(updater);
    });
  }

  function handleResetFilters() {
    startTransition(() => {
      setFilters(DEFAULT_FILTERS);
    });
  }

  function handleStartPickOnMap() {
    setDraftCoords(pinnedCoords);
    setSubmitOpen(false);
    setIsPickingLocation(true);
  }

  function handleCancelPick() {
    setIsPickingLocation(false);
    setDraftCoords(null);
    setSubmitOpen(true);
  }

  function handleConfirmPick() {
    if (draftCoords) {
      setPinnedCoords(draftCoords);
    }
    setIsPickingLocation(false);
    setDraftCoords(null);
    setSubmitOpen(true);
  }

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-background">
      <MapShell
        listings={filteredListings}
        selectedListingId={selectedListingId}
        showFloodZones={showFloodZones}
        activeCorridor={activeCorridor}
        isPickingLocation={isPickingLocation}
        pickedCoords={draftCoords}
        flyToCoords={flyToCoords}
        onSelectListing={setSelectedListingId}
        onSelectCorridor={setActiveCorridor}
        onPickCoords={setDraftCoords}
      />

      {!isPickingLocation ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <FilterBar
            activeCorridor={activeCorridor}
            onSelectCorridor={setActiveCorridor}
            filters={filters}
            vacantCount={filteredListings.length}
            onUpdateFilters={handleUpdateFilters}
            onResetFilters={handleResetFilters}
            onOpenSubmit={() => setSubmitOpen(true)}
            onOpenVote={() => setVoteOpen(true)}
          />
        </div>
      ) : null}

      {isPickingLocation ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="surface-floating pointer-events-auto flex w-full max-w-md flex-wrap items-center justify-between gap-3 rounded-[var(--radius-shell)] p-3">
            <p className="text-xs font-medium text-foreground">
              Tap the map to pin the boarding house
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancelPick}
                className="min-h-11 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={draftCoords === null}
                onClick={handleConfirmPick}
                className="min-h-11 text-xs"
              >
                Confirm Pin
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {!isPickingLocation ? (
        <div
          className={cn(
            "pointer-events-none fixed left-3 z-10 flex flex-col items-start gap-2 pb-[env(safe-area-inset-bottom)]",
            initialListings.length === 0 ? "bottom-28 md:bottom-9" : "bottom-9"
          )}
        >
          <button
            type="button"
            aria-pressed={showFloodZones}
            onClick={() => setShowFloodZones((prev) => !prev)}
            className={cn(
              "surface-floating pointer-events-auto inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium whitespace-nowrap transition-[background-color,color,box-shadow] duration-200 ease-[var(--ease-damped)] select-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:min-h-9",
              showFloodZones
                ? "bg-flood-moderate-subtle ring-flood-moderate/50 text-foreground"
                : "text-foreground hover:bg-surface"
            )}
          >
            <Waves className="size-3.5" aria-hidden="true" />
            Flood Zones
          </button>

          {showFloodZones ? (
            <div className="surface-floating pointer-events-auto inline-flex items-center gap-2.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full bg-flood-moderate"
                  aria-hidden="true"
                />
                Moderate
              </span>
              <span className="text-muted-foreground" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full bg-flood-high"
                  aria-hidden="true"
                />
                High
              </span>
            </div>
          ) : null}
        </div>
      ) : null}

      {!isPickingLocation && initialListings.length === 0 ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center px-14 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="surface-floating pointer-events-auto flex max-w-md flex-wrap items-center justify-center gap-2 rounded-full px-4 py-2 text-center text-xs font-medium text-foreground">
            <span>
              No verified rooms pinned yet in Roxas–Obrero–Bajada or
              Matina–Ecoland.
            </span>
            <button
              type="button"
              onClick={() => setSubmitOpen(true)}
              className="font-semibold text-verified underline-offset-4 hover:underline cursor-pointer"
            >
              Pin a room →
            </button>
          </div>
        </div>
      ) : null}

      <ListingDrawer
        listing={selectedListing}
        onClose={() => setSelectedListingId(null)}
      />

      <SubmitListingDialog
        open={submitOpen}
        onOpenChange={setSubmitOpen}
        activeCorridor={activeCorridor}
        pinnedCoords={pinnedCoords}
        onSetPinnedCoords={setPinnedCoords}
        onStartPickOnMap={handleStartPickOnMap}
        onFlyTo={setFlyToCoords}
      />

      <VoteCorridorDialog
        open={voteOpen}
        onOpenChange={setVoteOpen}
      />
    </main>
  );
}
