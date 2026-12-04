import { Suspense } from "react";
import { GridSkeleton, ListingGrid } from "@/components/marketplace/ListingGrid";
import { browseListings } from "@/lib/marketplace";
import { currentUser } from "@/lib/session";

type Props = { searchParams: Promise<{ query?: string }> };

async function Results({ searchParams }: Props) {
  const q = ((await searchParams).query ?? "").trim();
  const me = await currentUser();
  const listings = q ? await browseListings({ q, viewerId: me.id, limit: 120 }) : [];
  return (
    <>
      <h1 className="mb-3 text-[20px] font-bold">{q ? `Results for "${q}"` : "Search Marketplace"}</h1>
      <ListingGrid listings={listings} empty={q ? "No results found. Try a different search." : "Type something to search for."} />
    </>
  );
}

export default function MarketplaceSearch({ searchParams }: Props) {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
