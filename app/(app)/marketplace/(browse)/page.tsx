import { Suspense } from "react";
import { GridSkeleton, ListingGrid } from "@/components/marketplace/ListingGrid";
import { browseListings, cityOf } from "@/lib/marketplace";
import { currentUser } from "@/lib/session";

async function Picks() {
  const me = await currentUser();
  const [listings, city] = await Promise.all([browseListings({ viewerId: me.id, limit: 60 }), cityOf(me.id)]);
  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-4">
        <h1 className="text-[20px] font-bold">Today&apos;s picks</h1>
        {city && <span className="text-[15px] text-link">{city} · 40 mi</span>}
      </div>
      <ListingGrid listings={listings} />
    </>
  );
}

export default function Marketplace() {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <Picks />
    </Suspense>
  );
}
