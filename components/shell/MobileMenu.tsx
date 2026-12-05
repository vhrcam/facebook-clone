"use client";

import Link from "next/link";
import { useState } from "react";
import { signOut } from "@/app/login/actions";
import { leaveAfter } from "@/components/auth/loadPage";
import { Avatar } from "@/components/Avatar";
import { GearIcon, HelpIcon, LogoutIcon, ReportIcon, SearchIcon } from "@/components/icons";
import { SECTIONS } from "./MenuButton";

type Me = { name: string; username: string; avatar: string | null };

const row = "flex items-center gap-3 rounded-lg p-2 hover:bg-hover";

export function MobileMenu({ me }: { me: Me }) {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const items = SECTIONS.flatMap(([, list]) => list).filter((item) => !term || `${item.label} ${item.desc}`.toLowerCase().includes(term));
  return (
    <div className="mx-auto max-w-[680px] space-y-3 px-3 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-[24px] font-bold">Menu</h1>
        <Link href="/settings" aria-label="Settings" className="grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
          <GearIcon width={20} height={20} />
        </Link>
      </div>
      <label className="flex h-9 items-center gap-2 rounded-full bg-card px-3 shadow-card">
        <SearchIcon width={16} height={16} className="text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search menu" aria-label="Search menu" className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted" />
      </label>
      <Link href={`/${me.username}`} className="flex items-center gap-3 rounded-lg bg-card p-3 shadow-card hover:bg-hover">
        <Avatar user={me} size={40} />
        <span>
          <span className="block text-[17px] font-semibold">{me.name}</span>
          <span className="block text-[13px] text-muted">See your profile</span>
        </span>
      </Link>
      <div className="grid grid-cols-2 gap-2">
        {items.map((item) => (
          <Link key={item.label} href={item.href} className="flex flex-col gap-2 rounded-lg bg-card p-3 shadow-card hover:bg-hover">
            {item.icon}
            <span className="text-[15px] font-semibold leading-5">{item.label}</span>
          </Link>
        ))}
      </div>
      {!items.length && <p className="py-6 text-center text-[15px] text-muted">No results</p>}
      <div className="rounded-lg bg-card p-2 shadow-card">
        <Link href="/help" className={row}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-btn">
            <HelpIcon />
          </span>
          <span className="text-[15px] font-medium">Help & support</span>
        </Link>
        <Link href="/support" className={row}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-btn">
            <ReportIcon />
          </span>
          <span className="text-[15px] font-medium">Support Inbox</span>
        </Link>
        <Link href="/settings" className={row}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-btn">
            <GearIcon />
          </span>
          <span className="text-[15px] font-medium">Settings & privacy</span>
        </Link>
      </div>
      <form action={() => leaveAfter(signOut, "/")}>
        <button className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-btn text-[15px] font-semibold hover:bg-press">
          <LogoutIcon width={18} height={18} />
          Log out
        </button>
      </form>
    </div>
  );
}
