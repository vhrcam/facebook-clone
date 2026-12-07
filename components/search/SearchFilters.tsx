"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CakeIcon, ComposeIcon, FriendsIcon, MarketplaceIcon, PinIcon, VideoIcon } from "@/components/icons";
import { SectionChips } from "@/components/shell/SectionChips";

const Svg = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
    <path d={d} />
  </svg>
);

const FILTERS = [
  { slug: "top", label: "All", icon: <Svg d="M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm2 3v4h5V7zm7 0v2h5V7zm0 4v2h5v-2zm-7 2v2h12v-2zm0 4v1h12v-1z" /> },
  { slug: "posts", label: "Posts", icon: <ComposeIcon width={20} height={20} /> },
  { slug: "people", label: "People", icon: <FriendsIcon filled width={20} height={20} /> },
  { slug: "photos", label: "Photos", icon: <Svg d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 12.5V18h14v-3.5l-4-4.5-4 5-2.5-2.5zM8.5 7a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z" /> },
  { slug: "videos", label: "Videos", icon: <VideoIcon filled width={20} height={20} /> },
  { slug: "marketplace", label: "Marketplace", icon: <MarketplaceIcon filled width={20} height={20} /> },
  { slug: "pages", label: "Pages", icon: <Svg d="M5 3a1 1 0 0 1 1 1v.4c3.5-1.5 6.4 1.5 11.2-.3a.8.8 0 0 1 1.1.8v8.4a1 1 0 0 1-.6.9c-5 2-8-1.1-11.7.4V21a1 1 0 0 1-2 0V4a1 1 0 0 1 1-1z" /> },
  { slug: "places", label: "Places", icon: <PinIcon width={20} height={20} /> },
  { slug: "groups", label: "Groups", icon: <FriendsIcon width={20} height={20} /> },
  { slug: "events", label: "Events", icon: <CakeIcon width={20} height={20} /> },
];

function Panel({ active, q }: { active: string; q: string }) {
  return (
    <nav className="p-2">
      <h1 className="px-2 pb-1 pt-3 text-[24px] font-bold">Search results</h1>
      {q && <p className="px-2 pb-2 text-[15px] text-muted">for &ldquo;{q}&rdquo;</p>}
      <div className="mx-2 mb-2 border-t border-divider" />
      <h2 className="px-2 pb-1 text-[17px] font-semibold">Filters</h2>
      {FILTERS.map(({ slug, label, icon }) => {
        const on = slug === active;
        return (
          <Link
            key={slug}
            href={`/search/${slug}?q=${encodeURIComponent(q)}`}
            className={`flex h-[52px] items-center gap-3 rounded-lg px-2 text-[15px] font-semibold ${on ? "bg-hover" : "hover:bg-hover"}`}
          >
            <span className={`grid h-9 w-9 place-items-center rounded-full ${on ? "bg-blue text-white" : "bg-btn text-text"}`}>{icon}</span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SearchFilters() {
  const path = usePathname();
  const q = useSearchParams().get("q") ?? "";
  return <Panel active={path.split("/")[2] ?? "top"} q={q} />;
}

export function SearchFiltersPlaceholder() {
  return <Panel active="" q="" />;
}

function PhoneChips({ active, q }: { active: string; q: string }) {
  return (
    <SectionChips
      title={
        q ? (
          <>
            Search results <span className="text-[15px] font-normal text-muted">for &ldquo;{q}&rdquo;</span>
          </>
        ) : (
          "Search results"
        )
      }
      className="md:hidden"
      chips={FILTERS.map(({ slug, label }) => ({ href: `/search/${slug}?q=${encodeURIComponent(q)}`, label, active: slug === active }))}
    />
  );
}

export function SearchChips() {
  const path = usePathname();
  const q = useSearchParams().get("q") ?? "";
  return <PhoneChips active={path.split("/")[2] ?? "top"} q={q} />;
}

export function SearchChipsPlaceholder() {
  return <PhoneChips active="" q="" />;
}
