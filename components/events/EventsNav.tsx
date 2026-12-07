"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { GearIcon, GiftIcon, PlusIcon, SearchIcon } from "@/components/icons";
import { SectionChips } from "@/components/shell/SectionChips";
import { EventIcon } from "./icons";

const ROWS = [
  { href: "/events", label: "Home", icon: <EventIcon name="calendar" /> },
  { href: "/events/yours", label: "Your events", icon: <EventIcon name="host" /> },
  { href: "/events/birthdays", label: "Birthdays", icon: <GiftIcon width={20} height={20} /> },
];

const searchBox = "mx-2 mb-2 flex h-9 items-center gap-2 rounded-full bg-input px-3";
const searchInput = "w-full bg-transparent text-[15px] outline-none placeholder:text-muted";

function SearchEvents() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/search/events?q=${encodeURIComponent(q.trim())}`);
      }}
      className={searchBox}
    >
      <SearchIcon width={16} height={16} className="text-muted" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search events" aria-label="Search events" className={searchInput} />
    </form>
  );
}

export function EventsNav() {
  return <Nav path={usePathname() ?? ""} search={<SearchEvents />} />;
}

export function EventsNavPlaceholder() {
  return (
    <Nav
      path=""
      search={
        <div className={searchBox}>
          <SearchIcon width={16} height={16} className="text-muted" />
          <input disabled placeholder="Search events" className={searchInput} />
        </div>
      }
    />
  );
}

function Nav({ path, search }: { path: string; search: ReactNode }) {
  return (
    <nav className="p-2">
      <div className="flex items-center justify-between px-2 pb-2 pt-3">
        <h1 className="text-[24px] font-bold">Events</h1>
        <Link href="/events/yours" aria-label="Settings" className="grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
          <GearIcon width={20} height={20} />
        </Link>
      </div>
      {search}
      {ROWS.map(({ href, label, icon }) => {
        const active = path === href;
        return (
          <Link key={href} href={href} className={`flex h-[52px] items-center gap-3 rounded-lg px-2 ${active ? "bg-hover" : "hover:bg-hover"}`}>
            <span className={`grid h-9 w-9 place-items-center rounded-full ${active ? "bg-blue text-white" : "bg-btn text-text"}`}>{icon}</span>
            <span className="text-[15px] font-semibold">{label}</span>
          </Link>
        );
      })}
      <Link
        href="/events/create"
        className="mx-2 mt-2 flex h-9 items-center justify-center gap-1.5 rounded-md bg-blue-soft text-[15px] font-semibold text-link hover:brightness-95"
      >
        <PlusIcon width={16} height={16} />
        Create new event
      </Link>
    </nav>
  );
}

function PhoneChips({ path }: { path: string }) {
  return (
    <SectionChips
      title="Events"
      className="lg:hidden"
      create={{ href: "/events/create", label: "Create new event" }}
      search={{ placeholder: "Search events", href: "/search/events?q=" }}
      chips={ROWS.map(({ href, label }) => ({ href, label, active: path === href }))}
    />
  );
}

export function EventsChips() {
  return <PhoneChips path={usePathname() ?? ""} />;
}

export function EventsChipsPlaceholder() {
  return <PhoneChips path="" />;
}
