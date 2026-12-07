"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { BookmarkIcon, ChevronDown, GearIcon, MarketplaceIcon, MessengerIcon, PlusIcon, SearchIcon } from "@/components/icons";
import { chipClass, SectionChips } from "@/components/shell/SectionChips";
import { CATEGORIES, categoryLabel } from "./categories";
import { MarketIcon } from "./icons";

const ROWS = [
  { href: "/marketplace", label: "Browse all", icon: <MarketplaceIcon filled width={20} height={20} /> },
  { href: "/messages", label: "Inbox", icon: <MessengerIcon width={20} height={20} /> },
  { href: "/marketplace/you/selling", label: "Selling", icon: <MarketIcon name="selling" /> },
  { href: "/marketplace/you/saved", label: "Saved", icon: <BookmarkIcon width={20} height={20} /> },
];

const searchBox = "mx-2 mb-2 flex h-9 items-center gap-2 rounded-full bg-input px-3";
const searchInput = "w-full bg-transparent text-[15px] outline-none placeholder:text-muted";

function SearchMarketplace() {
  const router = useRouter();
  const [q, setQ] = useState(useSearchParams().get("query") ?? "");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/marketplace/search?query=${encodeURIComponent(q.trim())}`);
      }}
      className={searchBox}
    >
      <SearchIcon width={16} height={16} className="text-muted" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Marketplace" aria-label="Search Marketplace" className={searchInput} />
    </form>
  );
}

export function MarketplaceNav({ city }: { city: string | null }) {
  return <Nav path={usePathname() ?? ""} city={city} search={<SearchMarketplace />} />;
}

export function MarketplaceNavPlaceholder() {
  return (
    <Nav
      path=""
      city={null}
      search={
        <div className={searchBox}>
          <SearchIcon width={16} height={16} className="text-muted" />
          <input disabled placeholder="Search Marketplace" className={searchInput} />
        </div>
      }
    />
  );
}

function Row({ href, label, icon, active }: { href: string; label: string; icon: ReactNode; active: boolean }) {
  return (
    <Link href={href} className={`flex h-[52px] items-center gap-3 rounded-lg px-2 ${active ? "bg-hover" : "hover:bg-hover"}`}>
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${active ? "bg-blue text-white" : "bg-btn text-text"}`}>{icon}</span>
      <span className="text-[15px] font-semibold">{label}</span>
    </Link>
  );
}

function Nav({ path, city, search }: { path: string; city: string | null; search: ReactNode }) {
  return (
    <nav className="p-2">
      <div className="flex items-center justify-between px-2 pb-2 pt-3">
        <h1 className="text-[24px] font-bold">Marketplace</h1>
        <Link href="/marketplace/you/selling" aria-label="Settings" className="grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
          <GearIcon width={20} height={20} />
        </Link>
      </div>
      {search}
      {ROWS.map((r) => (
        <Row key={r.href} {...r} active={path === r.href} />
      ))}
      <Link
        href="/marketplace/create/item"
        className="mx-2 mt-2 flex h-9 items-center justify-center gap-1.5 rounded-md bg-blue-soft text-[15px] font-semibold text-link hover:brightness-95"
      >
        <PlusIcon width={16} height={16} />
        Create new listing
      </Link>
      <div className="mx-2 my-4 border-t border-divider" />
      <h2 className="px-2 text-[17px] font-semibold">Location</h2>
      <p className="px-2 pb-1 text-[15px] text-link">{city ? `${city} · Within 40 mi` : "Set your location"}</p>
      <div className="mx-2 my-4 border-t border-divider" />
      <h2 className="px-2 pb-1 text-[17px] font-semibold">Categories</h2>
      {CATEGORIES.map((c) => (
        <Row key={c.slug} href={`/marketplace/category/${c.slug}`} label={c.label} icon={<MarketIcon name={c.slug} />} active={path === `/marketplace/category/${c.slug}`} />
      ))}
    </nav>
  );
}

function PhoneChips({ path }: { path: string }) {
  const category = path.startsWith("/marketplace/category/") ? path.split("/")[3] : null;
  const [open, setOpen] = useState(false);
  return (
    <SectionChips
      title="Marketplace"
      className="lg:hidden"
      create={{ href: "/marketplace/create/item", label: "Create new listing" }}
      search={{ placeholder: "Search Marketplace", href: "/marketplace/search?query=" }}
      chips={ROWS.map(({ href, label }) => ({ href, label, active: path === href }))}
      extra={
        <button type="button" aria-expanded={open} data-active={category ? true : undefined} onClick={() => setOpen(!open)} className={chipClass(!!category)}>
          {category ? categoryLabel(category) : "Categories"}
          <ChevronDown width={16} height={16} className={open ? "rotate-180" : ""} />
        </button>
      }
    >
      {open && (
        <div className="mt-2 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const href = `/marketplace/category/${c.slug}`;
            return (
              <Link key={c.slug} href={href} onClick={() => setOpen(false)} aria-current={c.slug === category ? "page" : undefined} className={chipClass(c.slug === category)}>
                {c.label}
              </Link>
            );
          })}
        </div>
      )}
    </SectionChips>
  );
}

export function MarketplaceChips() {
  return <PhoneChips path={usePathname() ?? ""} />;
}

export function MarketplaceChipsPlaceholder() {
  return <PhoneChips path="" />;
}
