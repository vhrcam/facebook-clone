"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CompassIcon } from "@/components/groups/icons";
import { PersonAddIcon, PersonCheckIcon, PlusIcon } from "@/components/icons";
import { SectionChips } from "@/components/shell/SectionChips";
import { FlagIcon } from "./icons";
import { PageAvatar } from "./PageAvatar";

export type NavPage = { id: string; slug: string; name: string; avatar: string | null };

const ROWS = [
  { href: "/pages", label: "Your Pages", icon: <FlagIcon /> },
  { href: "/pages/discover", label: "Discover", icon: <CompassIcon /> },
  { href: "/pages/following", label: "Following", icon: <PersonCheckIcon width={20} height={20} /> },
  { href: "/pages/invites", label: "Invites", icon: <PersonAddIcon width={20} height={20} /> },
];

function Nav({ path, owned }: { path: string; owned: NavPage[] | null }) {
  return (
    <nav className="p-2">
      <h1 className="px-2 pb-2 pt-3 text-[24px] font-bold">Pages</h1>
      {ROWS.map(({ href, label, icon }) => {
        const active = path === href;
        return (
          <Link key={href} href={href} className={`flex h-[52px] items-center gap-3 rounded-lg px-2 ${active ? "bg-hover" : "hover:bg-hover"}`}>
            <span className={`grid h-9 w-9 place-items-center rounded-full ${active ? "bg-blue text-white" : "bg-btn text-text"}`}>{icon}</span>
            <span className="text-[17px] font-semibold">{label}</span>
          </Link>
        );
      })}
      <Link
        href="/pages/create"
        className="mx-2 mt-2 flex h-9 items-center justify-center gap-1.5 rounded-md bg-blue-soft text-[15px] font-semibold text-link hover:brightness-95"
      >
        <PlusIcon width={16} height={16} />
        Create new Page
      </Link>
      <div className="mx-2 my-4 border-t border-divider" />
      <h2 className="px-2 pb-1 text-[17px] font-semibold">Pages you manage</h2>
      {owned === null
        ? Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 p-2">
              <span className="h-9 w-9 rounded-full bg-btn" />
              <span className="h-4 w-40 rounded-full bg-btn" />
            </div>
          ))
        : owned.map((p) => (
            <Link key={p.id} href={`/p/${p.slug}`} className={`flex items-center gap-3 rounded-lg p-2 ${path.startsWith(`/p/${p.slug}`) ? "bg-hover" : "hover:bg-hover"}`}>
              <PageAvatar page={p} size={36} />
              <span className="truncate text-[15px] font-semibold">{p.name}</span>
            </Link>
          ))}
      {owned?.length === 0 && <p className="px-2 py-2 text-[15px] text-muted">Pages you create will show up here.</p>}
    </nav>
  );
}

export function PagesNav({ owned }: { owned: NavPage[] }) {
  return <Nav path={usePathname() ?? ""} owned={owned} />;
}

export function PagesNavPlaceholder() {
  return <Nav path="" owned={null} />;
}

function PhoneChips({ path }: { path: string }) {
  return (
    <SectionChips
      title="Pages"
      className="lg:hidden"
      create={{ href: "/pages/create", label: "Create new Page" }}
      search={{ placeholder: "Search Pages", href: "/search/pages?q=" }}
      chips={ROWS.map(({ href, label }) => ({ href, label, active: path === href }))}
    />
  );
}

export function PagesChips() {
  return <PhoneChips path={usePathname() ?? ""} />;
}

export function PagesChipsPlaceholder() {
  return <PhoneChips path="" />;
}
