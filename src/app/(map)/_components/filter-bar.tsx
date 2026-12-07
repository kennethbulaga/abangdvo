"use client";

import { cn } from "cn";
import { Plus, RotateCcw } from "lucide-react";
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

const dampedTransition =
  "transition-[background-color,color,box-shadow] duration-200 ease-[var(--ease-damped)]";

const focusRingClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const amenityChipBaseClass =
  "inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-3 text-xs whitespace-nowrap select-none cursor-pointer touch-manipulation md:min-h-8 md:px-2.5";

const amenityChipActiveClass =
  "bg-verified-subtle font-medium text-accent-brand ring-1 ring-inset ring-accent-brand/25";

const amenityChipInactiveClass =
  "bg-transparent font-normal text-muted-foreground hover:bg-surface hover:text-foreground";

export function FilterBar({
  activeCorridor,
  onSelectCorridor,
  filters,
  vacantCount,
  onUpdateFilters,
  onResetFilters,
  onOpenSubmit,
  onOpenVote,
}: FilterBarProps) {
  const showReset = hasActiveFilters(filters);

  return (
    <header className="surface-floating pointer-events-auto w-full max-w-full rounded-[var(--radius-shell)] p-2 md:w-fit md:max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-2 py-1 md:flex-nowrap md:gap-4">
        <span className="order-1 text-sm font-semibold tracking-[-0.025em] text-foreground">
          AbangDVO
        </span>

        <div className="order-3 flex w-full items-center justify-between gap-2 md:order-2 md:w-auto md:justify-start">
          <div
            role="group"
            aria-label="Corridor quick jump"
            className="inline-flex items-center gap-0.5 rounded-full bg-surface p-0.5"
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
                    "inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 text-xs whitespace-nowrap cursor-pointer touch-manipulation md:min-h-7",
                    dampedTransition,
                    focusRingClass,
                    isSelected
                      ? "bg-canvas font-medium text-foreground shadow-xs"
                      : "font-normal text-muted-foreground hover:text-foreground"
                  )}
                >
                  {isSelected ? (
                    <span
                      className="size-1.5 shrink-0 rounded-full bg-accent-brand"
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

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span
              className={cn(
                "items-center gap-1.5 rounded-full bg-surface px-2.5 py-0.5 text-xs text-muted-foreground tabular-nums",
                showReset ? "hidden sm:inline-flex" : "inline-flex"
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  vacantCount > 0 ? "bg-accent-brand" : "bg-muted-foreground/40"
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
              aria-label="Reset filters"
              tabIndex={showReset ? 0 : -1}
              className={cn(
                "min-h-8 items-center gap-1 rounded-full bg-surface px-2.5 text-xs font-medium text-secondary-foreground hover:bg-stone touch-manipulation md:inline-flex md:min-h-7",
                dampedTransition,
                focusRingClass,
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
        className="mt-1 flex items-center gap-2 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] md:flex-nowrap md:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        <div
          role="group"
          aria-label="Room type"
          className="inline-flex shrink-0 items-center gap-0.5 rounded-[var(--radius-group)] bg-surface p-0.5"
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
                  "inline-flex min-h-11 shrink-0 items-center justify-center rounded-[calc(var(--radius-group)-2px)] px-3 text-xs font-medium whitespace-nowrap select-none cursor-pointer touch-manipulation md:min-h-8 md:px-2.5",
                  dampedTransition,
                  focusRingClass,
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "bg-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Budget cap"
          className="inline-flex shrink-0 items-center gap-1"
        >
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
                    maxRentPhp:
                      prev.maxRentPhp === chip.value ? null : chip.value,
                  }))
                }
                className={cn(
                  "inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-3 text-xs font-medium whitespace-nowrap tabular-nums select-none cursor-pointer touch-manipulation md:min-h-8 md:px-2.5",
                  dampedTransition,
                  focusRingClass,
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface text-foreground hover:bg-stone"
                )}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Amenities"
          className="inline-flex shrink-0 items-center gap-1"
        >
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
              amenityChipBaseClass,
              dampedTransition,
              focusRingClass,
              filters.genderPolicy === "female_only"
                ? amenityChipActiveClass
                : amenityChipInactiveClass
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
              amenityChipBaseClass,
              dampedTransition,
              focusRingClass,
              filters.ownCrOnly
                ? amenityChipActiveClass
                : amenityChipInactiveClass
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
              amenityChipBaseClass,
              dampedTransition,
              focusRingClass,
              filters.wifiOnly
                ? amenityChipActiveClass
                : amenityChipInactiveClass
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
              amenityChipBaseClass,
              dampedTransition,
              focusRingClass,
              filters.noCurfewOnly
                ? amenityChipActiveClass
                : amenityChipInactiveClass
            )}
          >
            No Curfew
          </button>
        </div>
      </div>
    </header>
  );
}
