"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { GearIcon, PlusIcon, SearchIcon } from "@/components/icons";
import { SectionChips } from "@/components/shell/SectionChips";
import { longAgo } from "@/lib/time";
import { CompassIcon, GroupFeedIcon, GroupsIcon } from "./icons";

export type NavGroup = { id: string; slug: string; name: string; cover: string | null; lastPostAt: number | null; visitedAt: number | null };

const ITEMS = [
  { href: "/groups/feed", label: "Your feed", Icon: GroupFeedIcon },
  { href: "/groups/discover", label: "Discover", Icon: CompassIcon },
  { href: "/groups/joins", label: "Your groups", Icon: GroupsIcon },
];

export function GroupThumb({ cover, name, size }: { cover: string | null; name: string; size: number }) {
  return (
    <span className="relative shrink-0 overflow-hidden rounded-lg bg-btn" style={{ width: size, height: size }}>
      {cover ? (
        <Image src={cover} alt={name} fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <span className="grid h-full w-full place-items-center text-muted">
          <GroupsIcon width={size / 2} height={size / 2} />
        </span>
      )}
    </span>
  );
}

const searchBox = "mx-2 mb-2 flex h-9 items-center gap-2 rounded-full bg-input px-3";
const searchInput = "w-full bg-transparent text-[15px] outline-none placeholder:text-muted";

function SearchGroups() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/search/groups?q=${encodeURIComponent(q.trim())}`);
      }}
      className={searchBox}
    >
      <SearchIcon width={16} height={16} className="text-muted" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search groups" aria-label="Search groups" className={searchInput} />
    </form>
  );
}

export function GroupsNav({ joined }: { joined: NavGroup[] }) {
  return <Nav path={usePathname() ?? ""} joined={joined} search={<SearchGroups />} />;
}

export function GroupsNavPlaceholder() {
  return (
    <Nav
      path=""
      joined={null}
      search={
        <div className={searchBox}>
          <SearchIcon width={16} height={16} className="text-muted" />
          <input disabled placeholder="Search groups" className={searchInput} />
        </div>
      }
    />
  );
}

function Nav({ path, joined, search }: { path: string; joined: NavGroup[] | null; search: ReactNode }) {
  return (
    <nav className="p-2">
      <div className="flex items-center justify-between px-2 pb-2 pt-3">
        <h1 className="text-[24px] font-bold">Groups</h1>
        <Link href="/groups/joins" aria-label="Settings" className="grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
          <GearIcon width={20} height={20} />
        </Link>
      </div>
      {search}
      {ITEMS.map(({ href, label, Icon }) => {
        const active = path === href;
        return (
          <Link key={href} href={href} className={`flex h-[52px] items-center gap-3 rounded-lg px-2 ${active ? "bg-hover" : "hover:bg-hover"}`}>
            <span className={`grid h-9 w-9 place-items-center rounded-full ${active ? "bg-blue text-white" : "bg-btn text-text"}`}>
              <Icon />
            </span>
            <span className="text-[17px] font-semibold">{label}</span>
          </Link>
        );
      })}
      <Link
        href="/groups/create"
        className="mx-2 mt-2 flex h-9 items-center justify-center gap-1.5 rounded-md bg-blue-soft text-[15px] font-semibold text-link hover:brightness-95"
      >
        <PlusIcon width={16} height={16} />
        Create new group
      </Link>
      <div className="mx-2 my-4 border-t border-divider" />
      <div className="flex items-center justify-between px-2 pb-1">
        <h2 className="text-[17px] font-semibold">Groups you&apos;ve joined</h2>
        <Link href="/groups/joins" className="rounded-md px-2 py-1 text-[15px] text-link hover:bg-hover">
          See all
        </Link>
      </div>
      {joined === null
        ? Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 p-2">
              <span className="h-[60px] w-[60px] rounded-lg bg-btn" />
              <span className="h-4 w-40 rounded-full bg-btn" />
            </div>
          ))
        : joined.map((g) => {
            const active = path === `/groups/${g.slug}` || path.startsWith(`/groups/${g.slug}/`);
            const seen = g.lastPostAt ? `Last active ${longAgo(g.lastPostAt)}` : g.visitedAt ? `You last visited ${longAgo(g.visitedAt)}` : null;
            return (
              <Link key={g.id} href={`/groups/${g.slug}`} className={`flex items-center gap-3 rounded-lg p-2 ${active ? "bg-hover" : "hover:bg-hover"}`}>
                <GroupThumb cover={g.cover} name={g.name} size={60} />
                <span className="min-w-0">
                  <span className="line-clamp-2 text-[15px] font-semibold leading-5">{g.name}</span>
                  {seen && <span className="block text-[13px] text-muted">{seen}</span>}
                </span>
              </Link>
            );
          })}
      {joined?.length === 0 && <p className="px-2 py-3 text-[15px] text-muted">Groups you join will show up here.</p>}
    </nav>
  );
}

export function GroupsChips() {
  const path = usePathname() ?? "";
  if (!ITEMS.some((i) => i.href === path)) return null;
  return (
    <SectionChips
      title="Groups"
      className="lg:hidden"
      create={{ href: "/groups/create", label: "Create new group" }}
      search={{ placeholder: "Search groups", href: "/search/groups?q=" }}
      chips={ITEMS.map(({ href, label }) => ({ href, label, active: path === href }))}
    />
  );
}
