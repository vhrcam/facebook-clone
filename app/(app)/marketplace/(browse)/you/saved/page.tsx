import type { Metadata } from "next";
import { Suspense } from "react";
import { GridSkeleton, ListingGrid } from "@/components/marketplace/ListingGrid";
import { savedListings } from "@/lib/marketplace";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Saved items | Marketplace" };

async function Saved() {
  const me = await currentUser();
  const listings = await savedListings(me.id);
  return (
    <>
      <h1 className="mb-3 text-[20px] font-bold">Saved items</h1>
      <ListingGrid listings={listings} empty="Items you save will show up here." />
    </>
  );
}

export default function SavedItems() {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <Saved />
    </Suspense>
  );
}
