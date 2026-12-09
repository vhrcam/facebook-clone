"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { BookmarkIcon, GearIcon, SearchIcon, VideoIcon } from "@/components/icons";
import { LiveIcon } from "@/components/livevideo/Pills";
import { SectionChips } from "@/components/shell/SectionChips";
import { ReelsColor } from "@/components/shell/SidebarIcons";

const ROWS = [
  { href: "/watch", label: "Home", icon: <VideoIcon filled width={20} height={20} /> },
  { href: "/watch/live", label: "Live", icon: <LiveIcon width={20} height={20} /> },
  { href: "/reels", label: "Reels", icon: <ReelsColor /> },
  { href: "/saved", label: "Saved videos", icon: <BookmarkIcon width={20} height={20} /> },
];

const searchBox = "mx-2 mb-2 flex h-9 items-center gap-2 rounded-full bg-input px-3";
const searchInput = "w-full bg-transparent text-[15px] outline-none placeholder:text-muted";

function SearchVideos() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/search/videos?q=${encodeURIComponent(q.trim())}`);
      }}
      className={searchBox}
    >
      <SearchIcon width={16} height={16} className="text-muted" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search videos" aria-label="Search videos" className={searchInput} />
    </form>
  );
}

export function WatchNav() {
  return <Nav path={usePathname() ?? ""} search={<SearchVideos />} />;
}

export function WatchNavPlaceholder() {
  return (
    <Nav
      path=""
      search={
        <div className={searchBox}>
          <SearchIcon width={16} height={16} className="text-muted" />
          <input disabled placeholder="Search videos" className={searchInput} />
        </div>
      }
    />
  );
}

function Nav({ path, search }: { path: string; search: ReactNode }) {
  return (
    <nav className="p-2">
      <div className="flex items-center justify-between px-2 pb-2 pt-3">
        <h1 className="text-[24px] font-bold">Video</h1>
        <Link href="/settings" aria-label="Settings" className="grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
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
    </nav>
  );
}

function PhoneChips({ path }: { path: string }) {
  return (
    <SectionChips
      title="Video"
      className="lg:hidden"
      search={{ placeholder: "Search videos", href: "/search/videos?q=" }}
      chips={ROWS.map(({ href, label }) => ({ href, label, active: path === href }))}
    />
  );
}

export function WatchChips() {
  return <PhoneChips path={usePathname() ?? ""} />;
}

export function WatchChipsPlaceholder() {
  return <PhoneChips path="" />;
}
