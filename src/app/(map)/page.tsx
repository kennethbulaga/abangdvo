import { Suspense } from "react";
import { MapWorkspace } from "./_components/map-workspace";
import { getVacantListings } from "./_lib/get-listings";

function MapPageSkeleton() {
  return (
    <main
      className="relative h-dvh w-full overflow-hidden bg-secondary"
      aria-busy="true"
      aria-label="Loading map"
    >
      <div className="flex justify-center px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="w-full max-w-2xl rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
            <div className="h-5 w-44 rounded bg-secondary" />
            <div className="h-4 w-16 rounded bg-secondary" />
          </div>
          <div className="flex gap-2 px-3.5 py-2">
            <div className="h-11 w-20 rounded-full bg-secondary" />
            <div className="h-11 w-16 rounded-full bg-secondary" />
            <div className="h-11 w-16 rounded-full bg-secondary" />
            <div className="h-11 w-20 rounded-full bg-secondary" />
          </div>
        </div>
      </div>
    </main>
  );
}

async function ListingsLoader() {
  const listings = await getVacantListings();
  return <MapWorkspace initialListings={listings} />;
}

export default function MapPage() {
  return (
    <Suspense fallback={<MapPageSkeleton />}>
      <ListingsLoader />
    </Suspense>
  );
}
