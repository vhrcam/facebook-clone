import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/Avatar";
import { followersText } from "@/components/pages/format";
import { loadPage } from "@/components/pages/load";
import { pageFollowers } from "@/lib/pages";

type Props = { params: Promise<{ slug: string }> };

async function Content({ params }: Props) {
  const { me, page } = await loadPage((await params).slug);
  const followers = await pageFollowers(page.id, me.id);
  return (
    <div className="rounded-lg bg-card p-4 shadow-card">
      <h2 className="text-[20px] font-bold">Followers</h2>
      <p className="text-[15px] text-muted">{followersText(followers.length)}</p>
      {followers.length ? (
        <div className="mt-4 grid gap-1 sm:grid-cols-2">
          {followers.map((u) => (
            <Link key={u.id} href={`/${u.username}`} className="flex items-center gap-3 rounded-lg p-2 hover:bg-hover">
              <Avatar user={u} size={60} />
              <span className="min-w-0">
                <span className="block truncate text-[17px] font-semibold">{u.name}</span>
                {(u.id === me.id || u.friend) && <span className="text-[13px] text-muted">{u.id === me.id ? "You" : "Friend"}</span>}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-[15px] text-muted">No followers yet</p>
      )}
    </div>
  );
}

export default function PageFollowers({ params }: Props) {
  return (
    <Suspense fallback={<div className="h-[300px] rounded-lg bg-card shadow-card" />}>
      <Content params={params} />
    </Suspense>
  );
}
