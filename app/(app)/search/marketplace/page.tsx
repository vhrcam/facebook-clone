import { Suspense } from "react";
import { GridSkeleton, ListingGrid } from "@/components/marketplace/ListingGrid";
import { browseListings } from "@/lib/marketplace";
import { currentUser } from "@/lib/session";

type Props = { searchParams: Promise<{ q?: string }> };

async function Results({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").trim();
  const me = await currentUser();
  const listings = q ? await browseListings({ q, viewerId: me.id, limit: 60 }) : [];
  return (
    <section className="rounded-lg bg-card p-4 shadow-card">
      <h2 className="mb-3 text-[20px] font-bold">Marketplace</h2>
      <ListingGrid listings={listings} empty="No listings match your search." />
    </section>
  );
}

export default function MarketplaceResults({ searchParams }: Props) {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
