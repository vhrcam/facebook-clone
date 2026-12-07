"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState, type ReactNode } from "react";
import {
  BookmarkIcon,
  CakeIcon,
  ComposeIcon,
  FriendsIcon,
  GamingIcon,
  GiftIcon,
  HeartIcon,
  MarketplaceIcon,
  MenuIcon,
  MessengerIcon,
  PlusIcon,
  SearchIcon,
  VideoIcon,
} from "@/components/icons";
import { FeedsColor, FriendsColor, GroupsColor, MarketplaceColor, MemoriesColor, ReelsColor, SavedColor } from "./SidebarIcons";
import { useDismiss } from "./useDismiss";

const Tile = ({ bg, children }: { bg: string; children: ReactNode }) => (
  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white" style={{ background: bg }}>
    {children}
  </span>
);

const glyph = { width: 20, height: 20 };

const Flag = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
    <path d="M4 2.5a1 1 0 0 1 1 1v.3c3.7-1.6 6.6 1.6 11.5-.2a.8.8 0 0 1 1.1.8v8.4a1 1 0 0 1-.6.9c-5.1 2-8.2-1.2-12 .4v7.4a1 1 0 0 1-2 0V3.5a1 1 0 0 1 1-1z" />
  </svg>
);

export type MenuItem = { label: string; desc: string; href: string; icon: ReactNode };

export const SECTIONS: [string, MenuItem[]][] = [
  [
    "Social",
    [
      { label: "Events", desc: "Organize or find events and other things to do online and nearby.", href: "/events", icon: <Tile bg="#f02849"><CakeIcon {...glyph} /></Tile> },
      { label: "Friends", desc: "Search for friends or people you may know.", href: "/friends", icon: <FriendsColor /> },
      { label: "Groups", desc: "Connect with people who share your interests.", href: "/groups", icon: <GroupsColor /> },
      { label: "News Feed", desc: "See relevant posts from people and Pages you follow.", href: "/", icon: <Tile bg="#1877f2"><ComposeIcon {...glyph} /></Tile> },
      { label: "Feeds", desc: "See the most recent posts from your friends, groups, Pages and more.", href: "/feeds", icon: <FeedsColor /> },
      { label: "Pages", desc: "Discover and connect with businesses on Facebook.", href: "/pages", icon: <Tile bg="#f7923b"><Flag /></Tile> },
    ],
  ],
  [
    "Entertainment",
    [
      { label: "Gaming Video", desc: "Watch and connect with your favorite games and streamers.", href: "/gaming/videos", icon: <Tile bg="#1877f2"><GamingIcon filled {...glyph} /></Tile> },
      { label: "Play games", desc: "Play your favorite games.", href: "/gaming", icon: <Tile bg="#7b61ff"><GamingIcon filled {...glyph} /></Tile> },
      { label: "Video", desc: "A video destination personalized to your interests and connections.", href: "/watch", icon: <Tile bg="#1877f2"><VideoIcon filled {...glyph} /></Tile> },
      { label: "Reels", desc: "A Reels destination personalized to your interests and connections.", href: "/reels", icon: <ReelsColor /> },
    ],
  ],
  [
    "Shopping",
    [
      { label: "Orders and payments", desc: "A seamless, secure way to pay on the apps you already use.", href: "/pay", icon: <Tile bg="#2abba7"><GiftIcon {...glyph} /></Tile> },
      { label: "Marketplace", desc: "Buy and sell in your community.", href: "/marketplace", icon: <MarketplaceColor /> },
    ],
  ],
  [
    "Personal",
    [
      { label: "Memories", desc: "Browse your old photos, videos and posts on Facebook.", href: "/memories", icon: <MemoriesColor /> },
      { label: "Saved", desc: "Find posts, photos and videos that you saved for later.", href: "/saved", icon: <SavedColor /> },
    ],
  ],
  [
    "Community resources",
    [
      { label: "Fundraisers", desc: "Donate and raise money for nonprofits and personal causes.", href: "/fundraisers", icon: <Tile bg="#f3425f"><HeartIcon {...glyph} /></Tile> },
    ],
  ],
  [
    "More from Meta",
    [{ label: "Messenger", desc: "Chat instantly with friends and contacts.", href: "/messages", icon: <Tile bg="#a033ff"><MessengerIcon {...glyph} /></Tile> }],
  ],
];

export const CREATE: [string, ReactNode, string | null][] = [
  ["Post", <ComposeIcon key="p" {...glyph} />, null],
  ["Story", <BookmarkIcon key="s" {...glyph} />, "/stories/create"],
  ["Reel", <VideoIcon key="r" {...glyph} />, "/reels/create"],
  ["Life update", <Flag key="l" />, null],
];
export const CREATE_MORE: [string, ReactNode, string][] = [
  ["Page", <Flag key="pg" />, "/pages/create"],
  ["Ad", <PlusIcon key="ad" {...glyph} />, "/ads/create"],
  ["Group", <FriendsIcon key="g" filled {...glyph} />, "/groups/create"],
  ["Event", <CakeIcon key="e" {...glyph} />, "/events/create"],
  ["Marketplace listing", <MarketplaceIcon key="m" filled {...glyph} />, "/marketplace/create/item"],
  ["Fundraiser", <HeartIcon key="f" {...glyph} />, "/fundraisers/create"],
];

export function MenuButton({ className }: { className: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const match = (item: MenuItem) => !q.trim() || `${item.label} ${item.desc}`.toLowerCase().includes(q.trim().toLowerCase());
  const create = (label: string, href: string | null) => {
    close();
    if (href) router.push(href);
    else if (label === "Post") window.dispatchEvent(new Event("fb:compose"));
    else if (label === "Life update") window.dispatchEvent(new CustomEvent("fb:compose", { detail: { start: "life" } }));
  };

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-label="Menu" title="Menu" className={`${className} ${open ? "!bg-blue-soft !text-link" : ""}`}>
        <MenuIcon />
      </button>
      {open && (
        <div className="animate-pop thin-scrollbar absolute right-[-144px] top-12 z-50 max-h-[calc(100vh-72px)] w-[min(608px,calc(100vw-16px))] origin-top-right overflow-y-auto rounded-lg bg-wash p-4 shadow-menu">
          <h2 className="mb-3 text-[24px] font-bold">Menu</h2>
          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1 rounded-lg bg-card p-4 shadow-card">
              <label className="mb-2 flex h-9 items-center gap-2 rounded-full bg-input px-3">
                <SearchIcon width={16} height={16} className="text-muted" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search menu"
                  className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted"
                />
              </label>
              {SECTIONS.map(([title, items]) => {
                const shown = items.filter(match);
                if (!shown.length) return null;
                return (
                  <section key={title} className="border-b border-divider py-2 last:border-b-0">
                    <h3 className="px-2 py-2 text-[17px] font-semibold">{title}</h3>
                    {shown.map((item) => (
                      <Link key={item.label} href={item.href} onClick={close} className="flex gap-3 rounded-lg p-2 hover:bg-hover">
                        {item.icon}
                        <span>
                          <span className="block text-[15px] font-medium">{item.label}</span>
                          <span className="block text-[13px] leading-4 text-muted">{item.desc}</span>
                        </span>
                      </Link>
                    ))}
                  </section>
                );
              })}
            </div>
            <div className="hidden w-[200px] shrink-0 rounded-lg bg-card p-2 shadow-card sm:block">
              <h3 className="px-2 pb-1 pt-2 text-[20px] font-bold">Create</h3>
              {CREATE.map(([label, icon, href]) => (
                <button key={label} onClick={() => create(label, href)} className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-[15px] font-medium hover:bg-hover">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-btn text-text">{icon}</span>
                  {label}
                </button>
              ))}
              <div className="mx-2 my-2 border-t border-divider" />
              {CREATE_MORE.map(([label, icon, href]) => (
                <button key={label} onClick={() => create(label, href)} className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-[15px] font-medium hover:bg-hover">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-btn text-text">{icon}</span>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
