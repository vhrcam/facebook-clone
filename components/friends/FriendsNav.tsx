"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, FriendsIcon, GearIcon, GiftIcon, PersonAddIcon, PersonCheckIcon } from "@/components/icons";
import { SectionChips } from "@/components/shell/SectionChips";

const ITEMS = [
  { href: "/friends", label: "Home", icon: <FriendsIcon filled width={20} height={20} />, arrow: false },
  { href: "/friends/requests", label: "Friend requests", icon: <PersonCheckIcon width={20} height={20} />, arrow: true },
  { href: "/friends/suggestions", label: "Suggestions", icon: <PersonAddIcon width={20} height={20} />, arrow: true },
  { href: "/friends/list", label: "All friends", icon: <FriendsIcon width={20} height={20} />, arrow: true },
  { href: "/events/birthdays", label: "Birthdays", icon: <GiftIcon width={20} height={20} />, arrow: false },
  { href: "/friends/lists", label: "Custom lists", icon: <FriendsIcon width={20} height={20} />, arrow: true },
];

export function FriendsNav() {
  const path = usePathname();
  return <Nav path={path} />;
}

export function FriendsNavPlaceholder() {
  return <Nav path="" />;
}

function Nav({ path }: { path: string }) {
  return (
    <nav className="p-2">
      <div className="flex items-center justify-between px-2 pb-2 pt-3">
        <h1 className="text-[24px] font-bold">Friends</h1>
        <Link href="/settings" aria-label="Settings" className="grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
          <GearIcon width={20} height={20} />
        </Link>
      </div>
      {ITEMS.map(({ href, label, icon, arrow }) => {
        const active = path === href;
        return (
          <Link key={href} href={href} className={`flex h-[60px] items-center gap-3 rounded-lg px-2 ${active ? "bg-hover" : "hover:bg-hover"}`}>
            <span className={`grid h-9 w-9 place-items-center rounded-full ${active ? "bg-blue text-white" : "bg-btn text-text"}`}>
              {icon}
            </span>
            <span className="flex-1 text-[17px] font-semibold">{label}</span>
            {arrow && <ChevronRight width={22} height={22} className="text-muted" />}
          </Link>
        );
      })}
    </nav>
  );
}

function PhoneChips({ path }: { path: string }) {
  return (
    <SectionChips
      title="Friends"
      className="md:hidden"
      chips={ITEMS.map(({ href, label }, i) => ({ href, label, active: i === 0 ? path === href : path === href || path.startsWith(`${href}/`) }))}
    />
  );
}

export function FriendsChips() {
  return <PhoneChips path={usePathname() ?? ""} />;
}

export function FriendsChipsPlaceholder() {
  return <PhoneChips path="" />;
}
