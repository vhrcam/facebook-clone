"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteListing, markListing, messageSeller, toggleSavedListing } from "@/app/(app)/marketplace/actions";
import { Avatar } from "@/components/Avatar";
import { Confirm } from "@/components/groups/Confirm";
import { BookmarkIcon, ChevronLeft, ChevronRight, MessengerIcon, PinIcon } from "@/components/icons";
import { openChat } from "@/components/shell/ContactsList";
import type { Listing, ListingCard } from "@/lib/marketplace";
import { longAgo } from "@/lib/time";
import { categoryLabel, conditionLabel, formatPrice } from "./categories";
import { MarketIcon } from "./icons";

const square = "grid h-9 w-12 shrink-0 place-items-center rounded-md bg-btn hover:bg-press disabled:opacity-60";

function Photos({ listing }: { listing: Listing }) {
  const [index, setIndex] = useState(0);
  const photo = listing.photos[index];
  const many = listing.photos.length > 1;
  const go = (step: number) => setIndex((i) => (i + step + listing.photos.length) % listing.photos.length);
  return (
    <div className="relative flex min-h-[420px] flex-1 items-center justify-center overflow-hidden bg-black lg:h-full">
      {photo && (
        <>
          <Image src={photo.url} alt="" fill sizes="100vw" aria-hidden className="scale-110 object-cover opacity-30 blur-2xl" />
          <Image src={photo.url} alt={listing.title} fill sizes="(min-width: 1024px) 70vw, 100vw" priority className="object-contain" />
        </>
      )}
      {many && (
        <>
          <button onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-4 grid h-12 w-12 place-items-center rounded-full bg-white/80 text-black hover:bg-white">
            <ChevronLeft width={24} height={24} />
          </button>
          <button onClick={() => go(1)} aria-label="Next photo" className="absolute right-4 grid h-12 w-12 place-items-center rounded-full bg-white/80 text-black hover:bg-white">
            <ChevronRight width={24} height={24} />
          </button>
          <div className="absolute bottom-4 flex gap-2">
            {listing.photos.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setIndex(i)}
                aria-label={`Photo ${i + 1}`}
                className={`relative h-14 w-14 overflow-hidden rounded-md ${i === index ? "ring-2 ring-white" : "opacity-60 hover:opacity-100"}`}
              >
                <Image src={p.url} alt="" fill sizes="56px" className="object-cover" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function SellerTools({ listing }: { listing: Listing }) {
  const router = useRouter();
  const [status, setStatus] = useState(listing.status);
  const [deleting, setDeleting] = useState(false);
  const [pending, start] = useTransition();
  return (
    <div className="mt-4 flex gap-2">
      <button
        disabled={pending}
        onClick={() =>
          start(async () => {
            const next = status === "sold" ? "active" : "sold";
            if (await markListing(listing.id, next)) setStatus(next);
          })
        }
        className="flex h-9 flex-1 items-center justify-center rounded-md bg-blue-soft text-[15px] font-semibold text-link hover:brightness-95 disabled:opacity-60"
      >
        {status === "sold" ? "Mark as available" : "Mark as sold"}
      </button>
      <button onClick={() => setDeleting(true)} className="h-9 rounded-md bg-btn px-4 text-[15px] font-semibold hover:bg-press">
        Delete
      </button>
      {deleting && (
        <Confirm
          title="Delete listing?"
          body="This listing will be removed from Marketplace for everyone. You can't undo this."
          action="Delete"
          pending={pending}
          onClose={() => setDeleting(false)}
          onConfirm={() =>
            start(async () => {
              await deleteListing(listing.id);
              router.replace("/marketplace/you/selling");
            })
          }
        />
      )}
    </div>
  );
}

export function ItemView({ listing, own, more }: { listing: Listing; own: boolean; more: ListingCard[] }) {
  const [saved, setSaved] = useState(listing.saved);
  const [text, setText] = useState("Hi, is this available?");
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();
  const box = useRef<HTMLTextAreaElement>(null);
  const sold = listing.status === "sold";
  const send = () =>
    start(async () => {
      const seller = await messageSeller(listing.id, text);
      if (!seller) return;
      setSent(true);
      openChat(seller);
    });
  return (
    <div className="flex flex-col lg:h-[calc(100vh-56px)] lg:flex-row">
      <Photos listing={listing} />
      <aside className="thin-scrollbar w-full bg-card p-4 lg:h-full lg:w-[380px] lg:shrink-0 lg:overflow-y-auto">
        <p className="text-[13px] text-muted">
          <Link href="/marketplace" className="hover:underline">
            Marketplace
          </Link>
          {" › "}
          <Link href={`/marketplace/category/${listing.category}`} className="hover:underline">
            {categoryLabel(listing.category)}
          </Link>
        </p>
        <h1 className="mt-1 text-[24px] font-bold leading-tight">{listing.title}</h1>
        <p className="mt-1 flex items-center gap-2 text-[17px]">
          {formatPrice(listing.price)}
          {sold && <span className="rounded-md bg-btn px-2 py-0.5 text-[13px] font-semibold">Sold</span>}
        </p>
        <p className="mt-1 text-[13px] text-muted">
          Listed {longAgo(listing.createdAt)} in {listing.location ?? "your area"}
        </p>
        {own ? (
          <SellerTools listing={listing} />
        ) : (
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => box.current?.focus()}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover"
            >
              <MessengerIcon width={16} height={16} />
              Message
            </button>
            <button
              aria-label={saved ? "Unsave" : "Save"}
              title={saved ? "Unsave" : "Save"}
              disabled={pending}
              onClick={() => start(async () => setSaved(await toggleSavedListing(listing.id, !saved)))}
              className={`${square} ${saved ? "text-link" : ""}`}
            >
              <BookmarkIcon width={18} height={18} />
            </button>
            <button
              aria-label="Share"
              title="Copy link"
              onClick={() => navigator.clipboard?.writeText(window.location.href)}
              className={square}
            >
              <MarketIcon name="share" width={18} height={18} />
            </button>
          </div>
        )}
        <div className="my-4 border-t border-divider" />
        <h2 className="text-[17px] font-semibold">Details</h2>
        <dl className="mt-2 grid grid-cols-[110px_1fr] gap-y-1 text-[15px]">
          <dt className="text-muted">Condition</dt>
          <dd>{conditionLabel(listing.condition)}</dd>
          <dt className="text-muted">Category</dt>
          <dd>{categoryLabel(listing.category)}</dd>
        </dl>
        {listing.description && <p className="mt-3 whitespace-pre-line text-[15px]">{listing.description}</p>}
        <div className="relative mt-4 grid h-[120px] place-items-center overflow-hidden rounded-lg bg-[linear-gradient(135deg,#e3eedb,#d9e6f2)]">
          <span className="absolute h-24 w-24 rounded-full bg-blue/15 ring-2 ring-blue/40" />
          <PinIcon width={28} height={28} className="relative text-blue" />
        </div>
        <p className="mt-1 text-[13px] text-muted">{listing.location ?? "Location"} · Location is approximate</p>
        <div className="my-4 border-t border-divider" />
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-semibold">Seller information</h2>
          <Link href={`/${listing.seller.username}`} className="text-[15px] text-link hover:underline">
            Seller details
          </Link>
        </div>
        <Link href={`/${listing.seller.username}`} className="mt-3 flex items-center gap-3">
          <Avatar user={listing.seller} size={40} />
          <span>
            <span className="block text-[15px] font-semibold hover:underline">{listing.seller.name}</span>
            <span className="block text-[13px] text-muted">Joined Facebook in {new Date(listing.seller.joinedAt).getFullYear()}</span>
          </span>
        </Link>
        {!own && !sold && (
          <section className="mt-4 rounded-lg p-3 shadow-[0_0_0_1px_var(--divider)]">
            <p className="flex items-center gap-2 text-[17px] font-semibold">
              <MessengerIcon width={20} height={20} className="text-link" />
              Send seller a message
            </p>
            {sent ? (
              <div className="mt-3">
                <p className="text-[15px]">Message sent to {listing.seller.firstName}.</p>
                <button onClick={() => openChat(listing.seller.id)} className="mt-2 h-9 w-full rounded-md bg-btn text-[15px] font-semibold hover:bg-press">
                  See conversation
                </button>
              </div>
            ) : (
              <>
                <textarea
                  ref={box}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={2}
                  aria-label="Message to seller"
                  className="mt-3 w-full resize-none rounded-lg bg-input p-3 text-[15px] outline-none"
                />
                <button
                  disabled={pending || !text.trim()}
                  onClick={send}
                  className="mt-2 h-9 w-full rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-60"
                >
                  Send
                </button>
              </>
            )}
          </section>
        )}
        {more.length > 0 && (
          <>
            <div className="my-4 border-t border-divider" />
            <h2 className="text-[17px] font-semibold">More from {listing.seller.firstName}</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {more.map((m) => (
                <Link key={m.id} href={`/marketplace/item/${m.id}`} className="group">
                  <div className="relative aspect-square overflow-hidden rounded-lg bg-btn">
                    {m.photo && <Image src={m.photo} alt={m.title} fill sizes="170px" className="object-cover group-hover:brightness-95" />}
                  </div>
                  <p className="mt-1 text-[15px] font-semibold">{formatPrice(m.price)}</p>
                  <p className="truncate text-[13px]">{m.title}</p>
                </Link>
              ))}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
