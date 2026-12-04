import type { Metadata } from "next";
import { Suspense } from "react";
import { ItemView } from "@/components/marketplace/ItemView";
import { Unavailable } from "@/components/shell/Unavailable";
import { getListing, listingTitle, moreFromSeller } from "@/lib/marketplace";
import { currentUser } from "@/lib/session";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await listingTitle((await params).id);
  return { title: title ? `Marketplace – ${title}` : "Marketplace" };
}

async function Item({ params }: Props) {
  const { id } = await params;
  const me = await currentUser();
  const listing = await getListing(id, me.id);
  if (!listing) return <Unavailable />;
  const more = await moreFromSeller(listing.sellerId, listing.id, 4);
  return <ItemView listing={listing} own={listing.sellerId === me.id} more={more} />;
}

export default function ItemPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="h-[calc(100vh-56px)] bg-black" />}>
      <Item params={params} />
    </Suspense>
  );
}
