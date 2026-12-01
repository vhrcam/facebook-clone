"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import type { Person } from "@/lib/messages";

export function NewConversation() {
  const router = useRouter();
  const [q, setQ] = useState("");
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

  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg bg-card shadow-card">
      <div className="flex h-16 shrink-0 items-center px-4 text-[17px] font-semibold shadow-[0_1px_2px_var(--shadow)]">New message</div>
      <label className="flex shrink-0 items-center gap-2 border-b border-line px-4 py-3 text-[15px]">
        To:
        <input
          autoFocus
          value={q}
          aria-label="To"
          onChange={(e) => {
            setQ(e.target.value);
            if (!e.target.value.trim()) setPeople([]);
          }}
          className="min-w-0 flex-1 bg-transparent outline-none"
        />
      </label>
      <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto p-2">
        {people.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => router.push(`/messages/t/${p.id}`)}
            className="flex w-full max-w-[400px] items-center gap-3 rounded-lg p-2 text-left hover:bg-hover"
          >
            <Avatar user={p} size={36} online={p.online} />
            <span className="truncate text-[15px] font-medium">{p.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
