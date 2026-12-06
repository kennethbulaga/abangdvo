"use client";

import { cn } from "cn";
import { Plus, RotateCcw, Waves } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CORRIDOR_OPTIONS,
  hasActiveFilters,
  type CorridorId,
  type ListingFilters,
  type RoomType,
} from "../_lib/filter-listings";

interface FilterBarProps {
  activeCorridor: CorridorId;
  onSelectCorridor: (corridor: CorridorId) => void;
  filters: ListingFilters;
  vacantCount: number;
  showFloodZones: boolean;
  onToggleFloodZones: () => void;
  onUpdateFilters: (updater: (prev: ListingFilters) => ListingFilters) => void;
  onResetFilters: () => void;
  onOpenSubmit: () => void;
  onOpenVote: () => void;
}

const ROOM_TYPE_CHIPS: ReadonlyArray<{ label: string; value: RoomType }> = [
  { label: "Bedspace", value: "bedspace" },
  { label: "Solo", value: "solo_room" },
  { label: "Pad", value: "studio_pad" },
];

const BUDGET_CHIPS: ReadonlyArray<{ label: string; value: number }> = [
  { label: "≤ ₱3.5k", value: 3500 },
  { label: "≤ ₱5k", value: 5000 },
];

const chipBaseClass =
  "inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border px-3.5 text-xs font-medium whitespace-nowrap transition-colors select-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:min-h-8 md:px-3";
const chipActiveClass = "bg-primary text-primary-foreground border-primary";
const chipInactiveClass =
  "bg-card text-foreground border-border hover:bg-secondary";

export function FilterBar({
  activeCorridor,
  onSelectCorridor,
  filters,
  vacantCount,
  showFloodZones,
  onToggleFloodZones,
  onUpdateFilters,
  onResetFilters,
  onOpenSubmit,
  onOpenVote,
}: FilterBarProps) {
  const showReset = hasActiveFilters(filters);

  return (
    <header className="pointer-events-auto w-full max-w-full rounded-xl border border-border bg-card shadow-[0_2px_12px_rgba(9,9,11,0.08)] md:w-fit md:max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-border px-3.5 py-2 md:flex-nowrap md:gap-4">
        <span className="order-1 text-sm font-semibold tracking-tight text-foreground">
          AbangDVO
        </span>

        <div className="order-3 flex w-full items-center justify-between gap-2 md:order-2 md:w-auto md:justify-start">
          <div
            role="group"
            aria-label="Corridor quick jump"
            className="inline-flex items-center gap-0.5 rounded-full bg-secondary p-0.5"
          >
            {CORRIDOR_OPTIONS.map((corridor) => {
              const isSelected = activeCorridor === corridor.id;
              return (
                <button
                  key={corridor.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectCorridor(corridor.id)}
                  className={cn(
                    "inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 text-xs whitespace-nowrap transition-colors cursor-pointer touch-manipulation md:min-h-7",
                    isSelected
                      ? "bg-card font-medium text-foreground shadow-xs"
                      : "font-normal text-muted-foreground hover:text-foreground"
                  )}
                >
                  {isSelected ? (
                    <span
                      className="size-1.5 shrink-0 rounded-full bg-verified"
                      aria-hidden="true"
                    />
                  ) : null}
                  {corridor.id === "roxas-obrero-bajada" ? (
                    <>
                      <span className="sm:hidden">Roxas–Obrero</span>
                      <span className="hidden sm:inline">{corridor.label}</span>
                    </>
                  ) : (
                    corridor.label
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-xs text-muted-foreground tabular-nums">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  vacantCount > 0 ? "bg-verified" : "bg-muted-foreground/40"
                )}
                aria-hidden="true"
              />
              {vacantCount} vacant
            </span>

            <button
              type="button"
              onClick={onResetFilters}
              disabled={!showReset}
              aria-hidden={!showReset}
              tabIndex={showReset ? 0 : -1}
              className={cn(
                "min-h-8 items-center gap-1 rounded-full border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground transition-[opacity,colors] duration-150 hover:bg-muted touch-manipulation md:inline-flex md:min-h-7",
                showReset
                  ? "inline-flex cursor-pointer opacity-100"
                  : "hidden pointer-events-none opacity-0"
              )}
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="order-2 flex shrink-0 items-center gap-1.5 md:order-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onOpenVote}
            className="h-8 px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Vote Area
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onOpenSubmit}
            className="h-8 gap-1 rounded-full bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Submit
          </Button>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter rooms"
        className="flex items-center gap-1.5 overflow-x-auto px-3.5 py-2 [scrollbar-width:none] md:flex-nowrap md:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        {ROOM_TYPE_CHIPS.map((chip) => {
          const isActive = filters.roomType === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              aria-pressed={isActive}
              onClick={() =>
                onUpdateFilters((prev) => ({
                  ...prev,
                  roomType: prev.roomType === chip.value ? "all" : chip.value,
                }))
              }
              className={cn(
                chipBaseClass,
                isActive ? chipActiveClass : chipInactiveClass
              )}
            >
              {chip.label}
            </button>
          );
        })}

        {BUDGET_CHIPS.map((chip) => {
          const isActive = filters.maxRentPhp === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              aria-pressed={isActive}
              onClick={() =>
                onUpdateFilters((prev) => ({
                  ...prev,
                  maxRentPhp: prev.maxRentPhp === chip.value ? null : chip.value,
                }))
              }
              className={cn(
                chipBaseClass,
                "tabular-nums",
                isActive ? chipActiveClass : chipInactiveClass
              )}
            >
              {chip.label}
            </button>
          );
        })}

        <button
          type="button"
          aria-pressed={filters.genderPolicy === "female_only"}
          onClick={() =>
            onUpdateFilters((prev) => ({
              ...prev,
              genderPolicy:
                prev.genderPolicy === "female_only" ? "all" : "female_only",
            }))
          }
          className={cn(
            chipBaseClass,
            filters.genderPolicy === "female_only"
              ? chipActiveClass
              : chipInactiveClass
          )}
        >
          Female Only
        </button>

        <button
          type="button"
          aria-pressed={filters.ownCrOnly}
          onClick={() =>
            onUpdateFilters((prev) => ({
              ...prev,
              ownCrOnly: !prev.ownCrOnly,
            }))
          }
          className={cn(
            chipBaseClass,
            filters.ownCrOnly ? chipActiveClass : chipInactiveClass
          )}
        >
          Own CR
        </button>

        <button
          type="button"
          aria-pressed={filters.wifiOnly}
          onClick={() =>
            onUpdateFilters((prev) => ({
              ...prev,
              wifiOnly: !prev.wifiOnly,
            }))
          }
          className={cn(
            chipBaseClass,
            filters.wifiOnly ? chipActiveClass : chipInactiveClass
          )}
        >
          Wi-Fi
        </button>

        <button
          type="button"
          aria-pressed={filters.noCurfewOnly}
          onClick={() =>
            onUpdateFilters((prev) => ({
              ...prev,
              noCurfewOnly: !prev.noCurfewOnly,
            }))
          }
          className={cn(
            chipBaseClass,
            filters.noCurfewOnly ? chipActiveClass : chipInactiveClass
          )}
        >
          No Curfew
        </button>

        <div
          className="mx-0.5 hidden h-4 w-px shrink-0 bg-border md:block"
          aria-hidden="true"
        />

        <button
          type="button"
          aria-pressed={showFloodZones}
          onClick={onToggleFloodZones}
          className={cn(
            chipBaseClass,
            "gap-1.5",
            showFloodZones
              ? "bg-flood-moderate-subtle border-flood-moderate text-foreground"
              : chipInactiveClass
          )}
        >
          <Waves className="size-3.5" aria-hidden="true" />
          Flood Zones
        </button>
      </div>
    </header>
  );
}
