"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GroupsIcon } from "@/components/groups/icons";
import { FriendsIcon, GearIcon } from "@/components/icons";
import { FlagIcon } from "@/components/pages/icons";
import { SectionChips } from "@/components/shell/SectionChips";

const Svg = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
    <path d={d} />
  </svg>
);

export const StarIcon = () => <Svg d="m12 2.8 2.8 5.7 6.3.9-4.6 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" />;

const ROWS = [
  { href: "/feeds", label: "All", icon: <Svg d="M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm2 3v4h5V7zm7 0v2h5V7zm0 4v2h5v-2zm-7 2v2h12v-2zm0 4v1h12v-1z" /> },
  { href: "/feeds/favorites", label: "Favorites", icon: <StarIcon /> },
  { href: "/feeds/friends", label: "Friends", icon: <FriendsIcon filled width={20} height={20} /> },
  { href: "/feeds/groups", label: "Groups", icon: <GroupsIcon width={20} height={20} /> },
  { href: "/feeds/pages", label: "Pages", icon: <FlagIcon /> },
];

function Nav({ path, manage }: { path: string; manage: string }) {
  return (
    <nav className="p-2">
      <h1 className="px-2 pb-2 pt-3 text-[24px] font-bold">Feeds</h1>
      {ROWS.map(({ href, label, icon }) => {
        const active = path === href;
        return (
          <Link key={href} href={href} className={`flex h-[52px] items-center gap-3 rounded-lg px-2 ${active ? "bg-hover" : "hover:bg-hover"}`}>
            <span className={`grid h-9 w-9 place-items-center rounded-full ${active ? "bg-blue text-white" : "bg-btn text-text"}`}>{icon}</span>
            <span className="text-[15px] font-semibold">{label}</span>
          </Link>
        );
      })}
      <div className="mx-2 my-3 border-t border-divider" />
      <Link href={manage} className="flex h-[52px] items-center gap-3 rounded-lg px-2 hover:bg-hover">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-btn text-text">
          <GearIcon width={20} height={20} />
        </span>
        <span className="text-[15px] font-semibold">Manage favorites</span>
      </Link>
    </nav>
  );
}

export function FeedsNav({ manage }: { manage: string }) {
  return <Nav path={usePathname() ?? ""} manage={manage} />;
}

export function FeedsNavPlaceholder() {
  return <Nav path="" manage="/friends/lists" />;
}

function PhoneChips({ path }: { path: string }) {
  return <SectionChips title="Feeds" className="lg:hidden" chips={ROWS.map(({ href, label }) => ({ href, label, active: path === href }))} />;
}

export function FeedsChips() {
  return <PhoneChips path={usePathname() ?? ""} />;
}

export function FeedsChipsPlaceholder() {
  return <PhoneChips path="" />;
}
