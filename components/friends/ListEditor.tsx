"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteList, setMember } from "@/app/(app)/friends/lists/actions";
import { Avatar } from "@/components/Avatar";
import { Confirm } from "@/components/groups/Confirm";
import { SearchIcon } from "@/components/icons";

type Person = { id: string; name: string; username: string; avatar: string | null };

export function ListEditor({ listId, custom, members: initial, friends }: { listId: string; custom: boolean; members: Person[]; friends: Person[] }) {
  const [members, setMembers] = useState(initial);
  const [q, setQ] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [pending, start] = useTransition();
  const inList = new Set(members.map((m) => m.id));
  const term = q.trim().toLowerCase();
  const matches = term ? friends.filter((f) => !inList.has(f.id) && f.name.toLowerCase().includes(term)).slice(0, 8) : [];
  const toggle = (person: Person, member: boolean) =>
    start(async () => {
      if (!(await setMember(listId, person.id, member))) return;
      setMembers((list) => (member ? [...list, person].sort((a, b) => a.name.localeCompare(b.name)) : list.filter((m) => m.id !== person.id)));
      if (member) setQ("");
    });
  return (
    <>
      <section className="rounded-lg bg-card p-4 shadow-card">
        <h2 className="text-[17px] font-semibold">Add friends to this list</h2>
        <label className="mt-3 flex h-9 items-center gap-2 rounded-full bg-input px-3">
          <SearchIcon width={16} height={16} className="text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for friends" aria-label="Search for friends" className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted" />
        </label>
        {matches.length > 0 && (
          <ul className="mt-2">
            {matches.map((f) => (
              <li key={f.id} className="flex items-center gap-3 py-1.5">
                <Avatar user={f} size={40} />
                <span className="flex-1 text-[15px] font-semibold">{f.name}</span>
                <button disabled={pending} onClick={() => toggle(f, true)} className="h-9 rounded-md bg-blue-soft px-3 text-[15px] font-semibold text-link hover:brightness-95 disabled:opacity-60">
                  Add
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="rounded-lg bg-card p-4 shadow-card">
        <h2 className="text-[17px] font-semibold">
          On this list · <span className="text-muted">{members.length}</span>
        </h2>
        {members.length ? (
          <ul className="mt-2">
            {members.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-1.5">
                <Link href={`/${m.username}`}>
                  <Avatar user={m} size={48} />
                </Link>
                <Link href={`/${m.username}`} className="flex-1 text-[15px] font-semibold hover:underline">
                  {m.name}
                </Link>
                <button disabled={pending} onClick={() => toggle(m, false)} className="h-9 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press disabled:opacity-60">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center text-[15px] text-muted">No one is on this list yet.</p>
        )}
      </section>
      {custom && (
        <button onClick={() => setDeleting(true)} className="h-9 rounded-md bg-btn px-4 text-[15px] font-semibold hover:bg-press">
          Delete list
        </button>
      )}
      {deleting && (
        <Confirm
          title="Delete list?"
          body="This list will be deleted. The friends on it won't be told."
          action="Delete"
          pending={pending}
          onClose={() => setDeleting(false)}
          onConfirm={() => start(() => deleteList(listId))}
        />
      )}
    </>
  );
}
