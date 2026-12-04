import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GridSkeleton } from "@/components/marketplace/ListingGrid";
import { SellingList } from "@/components/marketplace/SellingList";
import { sellerListings } from "@/lib/marketplace";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Your listings | Marketplace" };

async function Listings() {
  const me = await currentUser();
  const listings = await sellerListings(me.id);
  const active = listings.filter((l) => l.status === "active").length;
  return (
    <div className="mx-auto max-w-[900px]">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold">Your listings</h1>
          <p className="text-[15px] text-muted">
            {active} active · {listings.length - active} sold
          </p>
        </div>
        <Link href="/marketplace/create/item" className="flex h-9 items-center rounded-md bg-blue px-4 text-[15px] font-semibold text-white hover:bg-blue-hover">
          Create new listing
        </Link>
      </div>
      {listings.length ? (
        <SellingList listings={listings} />
      ) : (
        <p className="py-20 text-center text-[17px] font-semibold text-muted">When you start selling, your listings will appear here.</p>
      )}
    </div>
  );
}

export default function Selling() {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <Listings />
    </Suspense>
  );
}
