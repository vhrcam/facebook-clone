import Image from "next/image";
import Link from "next/link";
import type { ListingCard } from "@/lib/marketplace";
import { formatPrice } from "./categories";

export function ListingTile({ listing }: { listing: ListingCard }) {
  const sold = listing.status === "sold";
  return (
    <Link href={`/marketplace/item/${listing.id}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-btn">
        {listing.photo && <Image src={listing.photo} alt={listing.title} fill sizes="240px" className="object-cover transition-[filter] group-hover:brightness-95" />}
        {sold && <span className="absolute left-2 top-2 rounded-md bg-black/70 px-2 py-0.5 text-[13px] font-semibold text-white">Sold</span>}
      </div>
      <p className="mt-1.5 text-[17px] font-semibold leading-5">{sold ? <span className="text-muted">Sold</span> : formatPrice(listing.price)}</p>
      <p className="line-clamp-2 text-[15px] leading-5">{listing.title}</p>
      {listing.location && <p className="truncate text-[13px] text-muted">{listing.location}</p>}
    </Link>
  );
}

export function ListingGrid({ listings, empty = "No listings to show right now." }: { listings: ListingCard[]; empty?: string }) {
  if (!listings.length) return <p className="py-20 text-center text-[17px] font-semibold text-muted">{empty}</p>;
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-x-2 gap-y-5">
      {listings.map((l) => (
        <ListingTile key={l.id} listing={l} />
      ))}
    </div>
  );
}

export function GridSkeleton() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-x-2 gap-y-5">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i}>
          <div className="aspect-square rounded-lg bg-btn" />
          <span className="mt-2 block h-4 w-16 rounded-full bg-btn" />
          <span className="mt-2 block h-3 w-32 rounded-full bg-btn" />
        </div>
      ))}
    </div>
  );
}
