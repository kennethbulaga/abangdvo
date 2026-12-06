"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import {
  GeolocateControl,
  Map,
  Marker,
  NavigationControl,
  setWorkerUrl,
  type ExpressionSpecification,
  type GeoJSONSourceSpecification,
  type MapMouseEvent,
} from "maplibre-gl";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import type { PublicListing } from "@/types/schemas";
import { formatPinPrice, type CorridorId } from "../_lib/filter-listings";

export interface PickedCoords {
  lat: number;
  lng: number;
}

interface MapShellProps {
  listings: PublicListing[];
  selectedListingId: string | null;
  showFloodZones: boolean;
  activeCorridor: CorridorId;
  isPickingLocation?: boolean;
  pickedCoords?: PickedCoords | null;
  flyToCoords?: PickedCoords | null;
  onSelectListing: (id: string) => void;
  onSelectCorridor?: (corridor: CorridorId) => void;
  onPickCoords?: (coords: PickedCoords) => void;
}

const CORRIDOR_CENTERS: Record<CorridorId, [number, number]> = {
  "roxas-obrero-bajada": [125.6128, 7.0816],
  "matina-ecoland": [125.5875, 7.0555],
};
const INITIAL_ZOOM = 14.5;
const OPENFREEMAP_POSITRON_STYLE =
  "https://tiles.openfreemap.org/styles/positron";
const FLOOD_SOURCE_ID = "davao-flood-hazard";
const FLOOD_FILL_LAYER_ID = "davao-flood-hazard-fill";
const FLOOD_LINE_LAYER_ID = "davao-flood-hazard-line";
const CORRIDOR_SOURCE_ID = "abangdvo-corridors";
const CORRIDOR_FILL_LAYER_ID = "abangdvo-corridors-fill";
const CORRIDOR_HALO_LAYER_ID = "abangdvo-corridors-halo";
const CORRIDOR_LINE_LAYER_ID = "abangdvo-corridors-line";

const DEFAULT_PIN_CLASS =
  "inline-flex items-center justify-center rounded-full border border-[#D4D4D8] bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#09090B] tabular-nums shadow-sm transition-transform hover:scale-105 cursor-pointer touch-manipulation";
const SELECTED_PIN_CLASS =
  "inline-flex items-center justify-center rounded-full border border-[#09090B] bg-[#09090B] px-2.5 py-1 text-xs font-semibold text-[#FFFFFF] tabular-nums shadow-sm ring-2 ring-[var(--verified)] scale-[1.08] transition-transform cursor-pointer touch-manipulation";

export function MapShell({
  listings,
  selectedListingId,
  showFloodZones,
  activeCorridor,
  isPickingLocation = false,
  pickedCoords = null,
  flyToCoords = null,
  onSelectListing,
  onSelectCorridor,
  onPickCoords,
}: MapShellProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const markerElementsRef = useRef<globalThis.Map<string, HTMLButtonElement>>(
    new globalThis.Map()
  );
  const pickerMarkerRef = useRef<Marker | null>(null);
  const floodLoadedRef = useRef(false);
  const prevCorridorRef = useRef<CorridorId>(activeCorridor);
  const isPickingLocationRef = useRef(isPickingLocation);
  const onSelectListingRef = useRef(onSelectListing);
  const onSelectCorridorRef = useRef(onSelectCorridor);
  const onPickCoordsRef = useRef(onPickCoords);

  useEffect(() => {
    isPickingLocationRef.current = isPickingLocation;
  }, [isPickingLocation]);

  useEffect(() => {
    onSelectListingRef.current = onSelectListing;
  }, [onSelectListing]);

  useEffect(() => {
    onSelectCorridorRef.current = onSelectCorridor;
  }, [onSelectCorridor]);

  useEffect(() => {
    onPickCoordsRef.current = onPickCoords;
  }, [onPickCoords]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) {
      return;
    }

    setWorkerUrl(
      new URL(
        "maplibre-gl/dist/maplibre-gl-worker.mjs",
        import.meta.url
      ).toString()
    );

    const map = new Map({
      container,
      style: OPENFREEMAP_POSITRON_STYLE,
      center: CORRIDOR_CENTERS[prevCorridorRef.current],
      zoom: INITIAL_ZOOM,
    });

    map.addControl(
      new GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: false,
      }),
      "bottom-right"
    );

    map.addControl(
      new NavigationControl({ showCompass: false }),
      "bottom-right"
    );

    let cancelled = false;

    map.once("load", async () => {
      try {
        const res = await fetch("/data/corridors.geojson");
        if (!res.ok || cancelled) {
          return;
        }
        const geojson =
          (await res.json()) as GeoJSONSourceSpecification["data"];
        if (cancelled || map.getSource(CORRIDOR_SOURCE_ID)) {
          return;
        }

        map.addSource(CORRIDOR_SOURCE_ID, {
          type: "geojson",
          data: geojson,
        });

        const firstSymbolLayerId = map
          .getStyle()
          ?.layers?.find((layer) => layer.type === "symbol")?.id;

        const initialCorridor = prevCorridorRef.current;

        map.addLayer(
          {
            id: CORRIDOR_FILL_LAYER_ID,
            type: "fill",
            source: CORRIDOR_SOURCE_ID,
            paint: {
              "fill-color": [
                "case",
                ["==", ["get", "id"], initialCorridor],
                "#059669",
                "#71717A",
              ],
              "fill-opacity": [
                "case",
                ["==", ["get", "id"], initialCorridor],
                0.06,
                0.015,
              ],
            },
          },
          firstSymbolLayerId
        );

        map.addLayer(
          {
            id: CORRIDOR_HALO_LAYER_ID,
            type: "line",
            source: CORRIDOR_SOURCE_ID,
            paint: {
              "line-color": "#059669",
              "line-width": 6,
              "line-opacity": [
                "case",
                ["==", ["get", "id"], initialCorridor],
                0.14,
                0,
              ],
              "line-blur": 2,
            },
          },
          firstSymbolLayerId
        );

        map.addLayer(
          {
            id: CORRIDOR_LINE_LAYER_ID,
            type: "line",
            source: CORRIDOR_SOURCE_ID,
            paint: {
              "line-color": [
                "case",
                ["==", ["get", "id"], initialCorridor],
                "#059669",
                "#71717A",
              ],
              "line-width": [
                "case",
                ["==", ["get", "id"], initialCorridor],
                2,
                1.5,
              ],
              "line-opacity": [
                "case",
                ["==", ["get", "id"], initialCorridor],
                0.85,
                0.35,
              ],
            },
          },
          firstSymbolLayerId
        );

        map.on("click", CORRIDOR_FILL_LAYER_ID, (event) => {
          if (isPickingLocationRef.current) {
            return;
          }
          const clickedId = event.features?.[0]?.properties?.id;
          if (
            (clickedId === "roxas-obrero-bajada" ||
              clickedId === "matina-ecoland") &&
            clickedId !== prevCorridorRef.current
          ) {
            onSelectCorridorRef.current?.(clickedId);
          }
        });

        map.on("mouseenter", CORRIDOR_FILL_LAYER_ID, () => {
          if (!isPickingLocationRef.current) {
            map.getCanvas().style.cursor = "pointer";
          }
        });

        map.on("mouseleave", CORRIDOR_FILL_LAYER_ID, () => {
          if (!isPickingLocationRef.current) {
            map.getCanvas().style.cursor = "";
          }
        });
      } catch {
        // Fail silently if corridor boundary GeoJSON is unavailable.
      }
    });

    mapRef.current = map;

    return () => {
      cancelled = true;
      for (const marker of markersRef.current) {
        marker.remove();
      }
      markersRef.current = [];
      markerElementsRef.current.clear();
      pickerMarkerRef.current?.remove();
      pickerMarkerRef.current = null;
      floodLoadedRef.current = false;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    if (floodLoadedRef.current) {
      const visibility = showFloodZones ? "visible" : "none";
      if (map.getLayer(FLOOD_FILL_LAYER_ID)) {
        map.setLayoutProperty(FLOOD_FILL_LAYER_ID, "visibility", visibility);
      }
      if (map.getLayer(FLOOD_LINE_LAYER_ID)) {
        map.setLayoutProperty(FLOOD_LINE_LAYER_ID, "visibility", visibility);
      }
      return;
    }

    if (!showFloodZones) {
      return;
    }

    let cancelled = false;

    async function loadFloodGeoJson() {
      try {
        const res = await fetch("/data/davao-flood-hazard.geojson");
        if (!res.ok) {
          if (!cancelled) {
            toast.info("Flood-hazard GeoJSON not added yet.");
          }
          return;
        }

        const geojson =
          (await res.json()) as GeoJSONSourceSpecification["data"];
        const activeMap = mapRef.current;
        if (cancelled || !activeMap) {
          return;
        }

        const applyLayers = () => {
          if (cancelled || activeMap.getSource(FLOOD_SOURCE_ID)) {
            return;
          }

          activeMap.addSource(FLOOD_SOURCE_ID, {
            type: "geojson",
            data: geojson,
          });

          const firstSymbolLayerId = activeMap
            .getStyle()
            ?.layers?.find((layer) => layer.type === "symbol")?.id;

          const hazardLevel: ExpressionSpecification = [
            "coalesce",
            ["get", "hazard"],
            ["get", "level"],
            "moderate",
          ];

          const hazardColor: ExpressionSpecification = [
            "match",
            hazardLevel,
            "high",
            "#DC2626",
            "moderate",
            "#F59E0B",
            "#F59E0B",
          ];

          const hazardOpacity: ExpressionSpecification = [
            "match",
            hazardLevel,
            "high",
            0.26,
            0.22,
          ];

          activeMap.addLayer(
            {
              id: FLOOD_FILL_LAYER_ID,
              type: "fill",
              source: FLOOD_SOURCE_ID,
              paint: {
                "fill-color": hazardColor,
                "fill-opacity": hazardOpacity,
              },
            },
            firstSymbolLayerId
          );

          activeMap.addLayer(
            {
              id: FLOOD_LINE_LAYER_ID,
              type: "line",
              source: FLOOD_SOURCE_ID,
              paint: {
                "line-color": hazardColor,
                "line-width": 1,
                "line-opacity": 0.5,
              },
            },
            firstSymbolLayerId
          );

          floodLoadedRef.current = true;
        };

        if (activeMap.isStyleLoaded()) {
          applyLayers();
        } else {
          activeMap.once("load", applyLayers);
        }
      } catch {
        if (!cancelled) {
          toast.info("Flood-hazard GeoJSON not added yet.");
        }
      }
    }

    void loadFloodGeoJson();

    return () => {
      cancelled = true;
    };
  }, [showFloodZones]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    for (const marker of markersRef.current) {
      marker.remove();
    }
    markersRef.current = [];
    markerElementsRef.current.clear();

    for (const listing of listings) {
      const pinEl = document.createElement("button");
      pinEl.type = "button";
      pinEl.textContent = formatPinPrice(listing.monthly_rent_php);
      pinEl.setAttribute(
        "aria-label",
        `${listing.title} — ${formatPinPrice(listing.monthly_rent_php)}`
      );
      pinEl.setAttribute("aria-pressed", "false");
      pinEl.style.zIndex = "1";
      pinEl.className = DEFAULT_PIN_CLASS;

      pinEl.addEventListener("click", (event) => {
        event.stopPropagation();
        onSelectListingRef.current(listing.id);
      });

      const marker = new Marker({
        element: pinEl,
        anchor: "center",
      })
        .setLngLat([listing.lng, listing.lat])
        .addTo(map);

      markersRef.current.push(marker);
      markerElementsRef.current.set(listing.id, pinEl);
    }
  }, [listings]);

  useEffect(() => {
    for (const [id, pinEl] of markerElementsRef.current.entries()) {
      const isSelected = id === selectedListingId;
      pinEl.setAttribute("aria-pressed", isSelected ? "true" : "false");
      pinEl.style.zIndex = isSelected ? "10" : "1";
      pinEl.className = isSelected ? SELECTED_PIN_CLASS : DEFAULT_PIN_CLASS;
    }
  }, [selectedListingId, listings]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    if (!isPickingLocation) {
      map.getCanvas().style.cursor = "";
      return;
    }

    map.getCanvas().style.cursor = "crosshair";

    const handleMapClick = (event: MapMouseEvent) => {
      onPickCoordsRef.current?.({
        lat: Number(event.lngLat.lat.toFixed(6)),
        lng: Number(event.lngLat.lng.toFixed(6)),
      });
    };

    map.on("click", handleMapClick);

    return () => {
      map.getCanvas().style.cursor = "";
      map.off("click", handleMapClick);
    };
  }, [isPickingLocation]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    if (!isPickingLocation || !pickedCoords) {
      pickerMarkerRef.current?.remove();
      pickerMarkerRef.current = null;
      return;
    }

    if (!pickerMarkerRef.current) {
      const el = document.createElement("div");
      el.className =
        "size-6 rounded-full border-2 border-white bg-[var(--verified)] shadow-md ring-2 ring-[var(--verified)]/40";
      el.setAttribute("aria-label", "Selected pin location");

      pickerMarkerRef.current = new Marker({
        element: el,
        anchor: "center",
      })
        .setLngLat([pickedCoords.lng, pickedCoords.lat])
        .addTo(map);
    } else {
      pickerMarkerRef.current.setLngLat([pickedCoords.lng, pickedCoords.lat]);
    }
  }, [isPickingLocation, pickedCoords]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !flyToCoords) {
      return;
    }

    map.flyTo({
      center: [flyToCoords.lng, flyToCoords.lat],
      zoom: 16,
      essential: true,
    });
  }, [flyToCoords]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || prevCorridorRef.current === activeCorridor) {
      return;
    }

    prevCorridorRef.current = activeCorridor;
    if (map.getLayer(CORRIDOR_FILL_LAYER_ID)) {
      map.setPaintProperty(CORRIDOR_FILL_LAYER_ID, "fill-color", [
        "case",
        ["==", ["get", "id"], activeCorridor],
        "#059669",
        "#71717A",
      ]);
      map.setPaintProperty(CORRIDOR_FILL_LAYER_ID, "fill-opacity", [
        "case",
        ["==", ["get", "id"], activeCorridor],
        0.06,
        0.015,
      ]);
    }
    if (map.getLayer(CORRIDOR_HALO_LAYER_ID)) {
      map.setPaintProperty(CORRIDOR_HALO_LAYER_ID, "line-opacity", [
        "case",
        ["==", ["get", "id"], activeCorridor],
        0.14,
        0,
      ]);
    }
    if (map.getLayer(CORRIDOR_LINE_LAYER_ID)) {
      map.setPaintProperty(CORRIDOR_LINE_LAYER_ID, "line-color", [
        "case",
        ["==", ["get", "id"], activeCorridor],
        "#059669",
        "#71717A",
      ]);
      map.setPaintProperty(CORRIDOR_LINE_LAYER_ID, "line-opacity", [
        "case",
        ["==", ["get", "id"], activeCorridor],
        0.85,
        0.35,
      ]);
      map.setPaintProperty(CORRIDOR_LINE_LAYER_ID, "line-width", [
        "case",
        ["==", ["get", "id"], activeCorridor],
        2,
        1.5,
      ]);
    }
    map.flyTo({
      center: CORRIDOR_CENTERS[activeCorridor],
      zoom: 14,
      duration: 700,
    });
  }, [activeCorridor]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      aria-label="Roxas–Obrero–Bajada vacancy map"
    />
  );
}
