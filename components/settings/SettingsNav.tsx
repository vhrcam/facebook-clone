"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AudienceFriendsIcon, LockIcon, MoonIcon, PencilIcon, SearchIcon } from "@/components/icons";
import { MetaLogo } from "@/components/auth/MetaLogo";

const GROUPS: [string, [string, string, ReactNode][]][] = [
  [
    "Preferences",
    [["/settings/dark-mode", "Dark mode", <MoonIcon key="m" width={20} height={20} />]],
  ],
  [
    "Audience and visibility",
    [["/settings/posts", "Posts", <AudienceFriendsIcon key="a" width={20} height={20} />]],
  ],
];

function Nav({ path }: { path: string }) {
  const row = (href: string, label: string, icon: ReactNode) => (
    <Link key={href} href={href} className={`flex h-[52px] items-center gap-3 rounded-lg px-2 text-[15px] font-medium ${path === href ? "bg-hover" : "hover:bg-hover"}`}>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-btn text-text">{icon}</span>
      {label}
    </Link>
  );
  return (
    <nav className="p-2">
      <h1 className="px-2 pb-2 pt-3 text-[24px] font-bold">Settings & privacy</h1>
      <label className="mx-2 mb-3 flex h-9 items-center gap-2 rounded-full bg-input px-3 text-muted">
        <SearchIcon width={16} height={16} />
        <span className="text-[15px]">Search settings</span>
      </label>
      <div className="mx-2 rounded-lg p-3 shadow-[0_1px_4px_var(--shadow-strong)]">
        <MetaLogo themed />
        <p className="mt-1 text-[17px] font-semibold">Accounts Center</p>
        <p className="text-[13px] text-muted">Password, security, personal details, ad preferences</p>
        <div className="mt-2 space-y-1">
          {row("/settings", "Personal details", <PencilIcon width={18} height={18} />)}
          {row("/settings/password", "Password and security", <LockIcon width={18} height={18} />)}
        </div>
      </div>
      {GROUPS.map(([title, items]) => (
        <section key={title} className="mt-3 border-t border-divider pt-3">
          <h2 className="px-2 pb-1 text-[17px] font-semibold">{title}</h2>
          {items.map(([href, label, icon]) => row(href, label, icon))}
        </section>
      ))}
    </nav>
  );
}

export function SettingsNav() {
  return <Nav path={usePathname()} />;
}

export function SettingsNavPlaceholder() {
  return <Nav path="" />;
}
