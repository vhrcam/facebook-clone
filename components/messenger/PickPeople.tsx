"use client";

import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { CloseIcon } from "@/components/icons";
import type { Person } from "@/lib/messages";

export function usePeople(q: string) {
  const [people, setPeople] = useState<Person[]>([]);
  useEffect(() => {
    if (!q.trim()) return;
    const timer = setTimeout(() => {
      fetch(`/api/messages?people=${encodeURIComponent(q.trim())}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((list) => list && setPeople(list), () => {});
    }, 150);
    return () => clearTimeout(timer);
  }, [q]);
  return q.trim() ? people : [];
}

export function ToField({ picked, q, onQ, onRemove }: { picked: Person[]; q: string; onQ: (q: string) => void; onRemove: (id: string) => void }) {
  return (
    <label className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-line px-4 py-2 text-[15px]">
      <span className="py-1">To:</span>
      {picked.map((p) => (
        <span key={p.id} className="flex items-center gap-1 rounded-md bg-blue-soft py-0.5 pr-1 pl-2 text-link">
          {p.name}
          <button type="button" aria-label={`Remove ${p.name}`} onClick={() => onRemove(p.id)} className="grid h-5 w-5 place-items-center rounded-full hover:bg-press">
            <CloseIcon width={10} height={10} />
          </button>
        </span>
      ))}
      <input
        autoFocus
        value={q}
        aria-label="To"
        onChange={(e) => onQ(e.target.value)}
        onKeyDown={(e) => e.key === "Backspace" && !q && picked.length > 0 && onRemove(picked[picked.length - 1].id)}
        className="min-w-[80px] flex-1 bg-transparent py-1 outline-none"
      />
    </label>
  );
}

export function PeopleResults({ people, picked, onPick, className = "" }: { people: Person[]; picked: Person[]; onPick: (p: Person) => void; className?: string }) {
  return people
    .filter((p) => !picked.some((x) => x.id === p.id))
    .map((p) => (
      <button key={p.id} type="button" onClick={() => onPick(p)} className={`flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-hover ${className}`}>
        <Avatar user={p} size={36} online={p.online} />
        <span className="truncate text-[15px] font-medium">{p.name}</span>
      </button>
    ));
}
