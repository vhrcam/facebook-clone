"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Silhouette } from "@/components/Avatar";
import { DotsIcon, SearchIcon } from "@/components/icons";

type Friend = { id: string; name: string; username: string; avatar: string | null; mutual: number };

export function FriendsList({ friends }: { friends: Friend[] }) {
  const [q, setQ] = useState("");
  const shown = friends.filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-[20px] font-bold">Friends</h2>
        <label className="flex h-9 w-[240px] items-center gap-2 rounded-full bg-input px-3 text-muted">
          <SearchIcon width={16} height={16} className="shrink-0" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            aria-label="Search friends"
            className="w-full bg-transparent text-[15px] text-text outline-none placeholder:text-muted"
          />
        </label>
      </div>
      <div className="mb-4 border-b border-divider">
        <span className="inline-block border-b-[3px] border-blue px-4 pb-3 text-[15px] font-semibold text-link">All friends</span>
      </div>
      {shown.length ? (
        <ul className="grid gap-2 md:grid-cols-2">
          {shown.map((f) => (
            <li key={f.id} className="flex items-center gap-4 rounded-lg border border-line p-4">
              <Link href={`/${f.username}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-btn">
                {f.avatar ? <Image src={f.avatar} alt={f.name} fill sizes="80px" className="object-cover" /> : <Silhouette className="h-full w-full" />}
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/${f.username}`} className="block truncate text-[17px] font-semibold hover:underline">
                  {f.name}
                </Link>
                {f.mutual > 0 && (
                  <span className="text-[13px] text-muted">
                    {f.mutual} mutual friend{f.mutual === 1 ? "" : "s"}
                  </span>
                )}
              </div>
              <button aria-label="Options" className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-hover">
                <DotsIcon width={18} height={18} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-8 text-center text-[17px] text-muted">{friends.length ? `No results for "${q.trim()}"` : "No friends to show"}</p>
      )}
    </>
  );
}
