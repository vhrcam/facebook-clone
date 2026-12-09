"use client";

import Link from "next/link";
import { useState } from "react";
import { Confirm } from "@/components/groups/Confirm";
import { CloseIcon, SearchIcon } from "@/components/icons";
import { hrefOf, Thumb } from "@/components/shell/SearchBox";
import { clearAll, forget } from "@/components/shell/search-actions";
import type { Recent } from "@/lib/search";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function dayLabel(ms: number, now: Date) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (ms >= today) return "Today";
  if (ms >= today - 86_400_000) return "Yesterday";
  const d = new Date(ms);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}${d.getFullYear() === now.getFullYear() ? "" : `, ${d.getFullYear()}`}`;
}

function clock(ms: number) {
  const d = new Date(ms);
  return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${d.getHours() < 12 ? "AM" : "PM"}`;
}

export function SearchHistory({ initial, now }: { initial: Recent[]; now: number }) {
  const [list, setList] = useState(initial);
  const [confirming, setConfirming] = useState(false);
  const days: { label: string; items: Recent[] }[] = [];
  for (const r of list) {
    const label = dayLabel(r.at, new Date(now));
    const last = days.at(-1);
    if (last?.label === label) last.items.push(r);
    else days.push({ label, items: [r] });
  }

  return (
    <section className="mt-4 rounded-lg bg-card pb-2 shadow-card">
      <div className="flex items-center justify-between border-b border-divider px-4 py-3">
        <h2 className="text-[17px] font-semibold">Searches</h2>
        <button
          disabled={!list.length}
          onClick={() => setConfirming(true)}
          className="rounded-md px-2 py-1 text-[15px] font-semibold text-link hover:bg-hover disabled:text-muted disabled:hover:bg-transparent"
        >
          Clear searches
        </button>
      </div>
      {!list.length && <p className="py-10 text-center text-[17px] font-semibold text-muted">No searches to show.</p>}
      {days.map((day) => (
        <div key={day.label} className="px-4 pt-3">
          <h3 className="mb-1 text-[17px] font-semibold">{day.label}</h3>
          <ul>
            {day.items.map((r) => (
              <li key={r.id} className="flex items-center gap-3 py-2">
                {r.hit ? (
                  <Thumb hit={r.hit} />
                ) : (
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-btn text-muted">
                    <SearchIcon width={16} height={16} />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px]">
                    You searched for{" "}
                    <Link href={r.hit ? hrefOf(r.hit) : `/search/top?q=${encodeURIComponent(r.query ?? "")}`} className="font-semibold hover:underline">
                      {r.hit?.name ?? r.query}
                    </Link>
                  </p>
                  <p className="text-[13px] text-muted">{clock(r.at)}</p>
                </div>
                <button
                  aria-label="Delete"
                  onClick={() => {
                    setList((items) => items.filter((x) => x.id !== r.id));
                    forget(r.id);
                  }}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-hover"
                >
                  <CloseIcon width={12} height={12} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {confirming && (
        <Confirm
          title="Clear searches?"
          body="You can't undo this. All of your searches will be removed from your search history."
          action="Clear searches"
          onConfirm={() => {
            setList([]);
            setConfirming(false);
            clearAll();
          }}
          onClose={() => setConfirming(false)}
        />
      )}
    </section>
  );
}
