"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteListing, markListing } from "@/app/(app)/marketplace/actions";
import { Confirm } from "@/components/groups/Confirm";
import { Dropdown } from "@/components/groups/Dropdown";
import { DotsIcon } from "@/components/icons";
import type { ListingCard } from "@/lib/marketplace";
import { formatPrice } from "./categories";

type Mine = ListingCard & { saves: number };

function Row({ listing }: { listing: Mine }) {
  const router = useRouter();
  const [status, setStatus] = useState(listing.status);
  const [deleting, setDeleting] = useState(false);
  const [gone, setGone] = useState(false);
  const [pending, start] = useTransition();
  if (gone) return null;
  const sold = status === "sold";
  const listed = new Date(listing.createdAt).toLocaleDateString("en-US", { month: "numeric", day: "numeric" });
  return (
    <li className="flex gap-3 rounded-lg bg-card p-3 shadow-card">
      <Link href={`/marketplace/item/${listing.id}`} className="relative h-[120px] w-[120px] shrink-0 overflow-hidden rounded-lg bg-btn">
        {listing.photo && <Image src={listing.photo} alt={listing.title} fill sizes="120px" className="object-cover" />}
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={`/marketplace/item/${listing.id}`} className="block truncate text-[17px] font-semibold hover:underline">
          {listing.title}
        </Link>
        <p className="text-[15px]">{formatPrice(listing.price)}</p>
        <p className="mt-0.5 text-[13px] text-muted">
          <span className={sold ? "font-semibold text-text" : "font-semibold text-[#31a24c]"}>{sold ? "Sold" : "Active"}</span>
          {` · Listed on ${listed}`}
          {listing.saves > 0 && ` · ${listing.saves} save${listing.saves === 1 ? "" : "s"}`}
        </p>
        <div className="mt-3 flex gap-2">
          <button
            disabled={pending}
            onClick={() =>
              start(async () => {
                const next = sold ? "active" : "sold";
                if (await markListing(listing.id, next)) setStatus(next);
              })
            }
            className="h-9 rounded-md bg-blue-soft px-3 text-[15px] font-semibold text-link hover:brightness-95 disabled:opacity-60"
          >
            {sold ? "Mark as available" : "Mark as sold"}
          </button>
          <Dropdown
            label="More"
            button={<DotsIcon width={16} height={16} />}
            className="grid h-9 w-12 place-items-center rounded-md bg-btn hover:bg-press"
            align="left"
            items={[
              { label: "View listing", onSelect: () => router.push(`/marketplace/item/${listing.id}`) },
              { label: "Delete listing", onSelect: () => setDeleting(true) },
            ]}
          />
        </div>
      </div>
      {deleting && (
        <Confirm
          title="Delete listing?"
          body="This listing will be removed from Marketplace for everyone. You can't undo this."
          action="Delete"
          pending={pending}
          onClose={() => setDeleting(false)}
          onConfirm={() =>
            start(async () => {
              if (await deleteListing(listing.id)) setGone(true);
              setDeleting(false);
            })
          }
        />
      )}
    </li>
  );
}

export function SellingList({ listings }: { listings: Mine[] }) {
  return (
    <ul className="space-y-3">
      {listings.map((l) => (
        <Row key={l.id} listing={l} />
      ))}
    </ul>
  );
}
