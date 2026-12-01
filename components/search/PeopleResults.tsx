import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { searchPeople, type PersonResult } from "@/lib/search";
import { currentUser } from "@/lib/session";
import { PersonActions } from "./PersonActions";

function detail(p: PersonResult) {
  return [
    p.rel === "friends" ? "Friend" : p.mutual ? `${p.mutual} mutual friend${p.mutual === 1 ? "" : "s"}` : null,
    p.city ? `Lives in ${p.city}` : p.work,
  ]
    .filter(Boolean)
    .join(" · ");
}

function PersonRow({ p }: { p: PersonResult }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <Link href={`/${p.user.username}`}>
        <Avatar user={p.user} size={60} />
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={`/${p.user.username}`} className="block truncate text-[17px] font-semibold hover:underline">
          {p.user.name}
        </Link>
        <p className="truncate text-[13px] text-muted">{detail(p)}</p>
      </div>
      <PersonActions userId={p.user.id} rel={p.rel} />
    </li>
  );
}

export async function PeopleResults({ q, limit, seeAll }: { q: string; limit?: number; seeAll?: boolean }) {
  const user = await currentUser();
  const people = await searchPeople(user.id, q, limit ?? 50);
  if (!people.length) {
    return seeAll ? null : (
      <section className="rounded-lg bg-card p-6 text-center shadow-card">
        <p className="text-[20px] font-bold">We didn&apos;t find any results</p>
        <p className="mt-1 text-[15px] text-muted">Make sure everything is spelled correctly or try different keywords.</p>
      </section>
    );
  }
  return (
    <section className="rounded-lg bg-card px-4 pb-2 pt-3 shadow-card">
      <h2 className="text-[20px] font-bold">People</h2>
      <ul>
        {people.map((p) => (
          <PersonRow key={p.user.id} p={p} />
        ))}
      </ul>
      {seeAll && (
        <Link
          href={`/search/people?q=${encodeURIComponent(q)}`}
          className="mb-2 mt-1 flex h-9 items-center justify-center rounded-md bg-btn text-[15px] font-semibold hover:bg-press"
        >
          See all
        </Link>
      )}
    </section>
  );
}

export function ResultsSkeleton() {
  return (
    <section className="space-y-4 rounded-lg bg-card p-4 shadow-card">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="h-[60px] w-[60px] rounded-full bg-btn" />
          <span className="h-3 w-48 rounded-full bg-btn" />
        </div>
      ))}
    </section>
  );
}
