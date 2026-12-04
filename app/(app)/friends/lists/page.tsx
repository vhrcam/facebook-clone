import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { createList } from "./actions";
import { friendLists, LIST_NOTES } from "@/lib/friend-lists";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Custom lists" };

async function Lists() {
  const me = await currentUser();
  const lists = await friendLists(me.id);
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {lists.map((l) => (
        <Link key={l.id} href={`/friends/lists/${l.id}`} className="rounded-lg bg-card p-4 shadow-card hover:bg-hover">
          <p className="text-[17px] font-semibold">{l.name}</p>
          <p className="mt-0.5 text-[13px] text-muted">{LIST_NOTES[l.kind] ?? LIST_NOTES.custom}</p>
          <div className="mt-3 flex items-center gap-2">
            <span className="flex">
              {l.preview.map((src, i) => (
                <span key={i} className={`relative h-7 w-7 overflow-hidden rounded-full bg-btn ring-2 ring-card ${i ? "-ml-2" : ""}`}>
                  {src && <Image src={src} alt="" fill sizes="28px" className="object-cover" />}
                </span>
              ))}
            </span>
            <span className="text-[13px] text-muted">
              {l.count} friend{l.count === 1 ? "" : "s"}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function CustomLists() {
  return (
    <div className="mx-auto max-w-[1000px] space-y-4">
      <div>
        <h1 className="text-[20px] font-bold">Custom lists</h1>
        <p className="text-[15px] text-muted">Organize your friends into lists so you can choose who sees what and keep up with the people you care about.</p>
      </div>
      <form action={createList} className="flex gap-2 rounded-lg bg-card p-4 shadow-card">
        <input name="name" required maxLength={60} placeholder="List name" aria-label="List name" className="h-9 flex-1 rounded-md bg-input px-3 text-[15px] outline-none" />
        <button className="h-9 rounded-md bg-blue px-4 text-[15px] font-semibold text-white hover:bg-blue-hover">Create list</button>
      </form>
      <Suspense fallback={<div className="h-40 rounded-lg bg-card shadow-card" />}>
        <Lists />
      </Suspense>
    </div>
  );
}
