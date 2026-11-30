import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Silhouette } from "@/components/Avatar";
import { DotsIcon, SearchIcon } from "@/components/icons";
import { loadProfile } from "@/components/profile/data";
import { card } from "@/components/profile/IntroCards";
import { mutualMany } from "@/lib/friends";

type Props = { params: Promise<{ username: string }> };

async function Friends({ params }: Props) {
  const { viewer, profile, friends } = await loadProfile((await params).username);
  const mutual = await mutualMany(viewer.id, friends.map((f) => f.id), 0);
  return (
    <section className={card}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[20px] font-bold">Friends</h2>
        <label className="flex h-9 w-[240px] items-center gap-2 rounded-full bg-input px-3 text-muted">
          <SearchIcon width={16} height={16} />
          <span className="text-[15px]">Search</span>
        </label>
      </div>
      <div className="mb-4 border-b border-divider">
        <span className="inline-block border-b-[3px] border-blue px-4 pb-3 text-[15px] font-semibold text-link">All friends</span>
      </div>
      {friends.length ? (
        <ul className="grid gap-2 md:grid-cols-2">
          {friends.map((f) => {
            const m = mutual.get(f.id)?.count ?? 0;
            return (
              <li key={f.id} className="flex items-center gap-4 rounded-lg border border-line p-4">
                <Link href={`/${f.username}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-btn">
                  {f.avatar ? <Image src={f.avatar} alt={f.name} fill sizes="80px" className="object-cover" /> : <Silhouette className="h-full w-full" />}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/${f.username}`} className="block truncate text-[17px] font-semibold hover:underline">
                    {f.name}
                  </Link>
                  {f.id !== viewer.id && m > 0 && (
                    <span className="text-[13px] text-muted">
                      {m} mutual friend{m === 1 ? "" : "s"}
                    </span>
                  )}
                </div>
                <button aria-label="Options" className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-hover">
                  <DotsIcon width={18} height={18} />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="py-8 text-center text-[17px] text-muted">No friends to show</p>
      )}
      <p className="sr-only">{profile.name}</p>
    </section>
  );
}

export default function FriendsPage({ params }: Props) {
  return (
    <Suspense fallback={<section className={`${card} h-80`} />}>
      <Friends params={params} />
    </Suspense>
  );
}
