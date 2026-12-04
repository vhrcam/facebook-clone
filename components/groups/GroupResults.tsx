import Link from "next/link";
import { searchGroups } from "@/lib/groups";
import { currentUser } from "@/lib/session";
import { memberCount } from "./format";
import { GroupThumb } from "./GroupsNav";
import { JoinButton } from "./JoinButton";

export async function GroupResults({ q, limit, seeAll }: { q: string; limit?: number; seeAll?: boolean }) {
  const me = await currentUser();
  const groups = q ? await searchGroups(q, me.id, limit ?? 40) : [];
  if (!groups.length) {
    return seeAll ? null : (
      <section className="rounded-lg bg-card p-6 text-center shadow-card">
        <p className="text-[20px] font-bold">We didn&apos;t find any results</p>
        <p className="mt-1 text-[15px] text-muted">Make sure everything is spelled correctly or try different keywords.</p>
      </section>
    );
  }
  return (
    <section className="rounded-lg bg-card px-4 pb-2 pt-3 shadow-card">
      <h2 className="text-[20px] font-bold">Groups</h2>
      <ul>
        {groups.map((g) => (
          <li key={g.id} className="flex items-center gap-3 py-2">
            <Link href={`/groups/${g.slug}`}>
              <GroupThumb cover={g.cover} name={g.name} size={60} />
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/groups/${g.slug}`} className="block truncate text-[17px] font-semibold hover:underline">
                {g.name}
              </Link>
              <p className="truncate text-[13px] text-muted">
                {g.privacy === "private" ? "Private" : "Public"} · {memberCount(g.members)}
                {g.membership === "admin" || g.membership === "member" ? " · You're a member" : ""}
              </p>
            </div>
            <JoinButton groupId={g.id} slug={g.slug} membership={g.membership} />
          </li>
        ))}
      </ul>
      {seeAll && (
        <Link
          href={`/search/groups?q=${encodeURIComponent(q)}`}
          className="mb-2 mt-1 flex h-9 items-center justify-center rounded-md bg-btn text-[15px] font-semibold hover:bg-press"
        >
          See all
        </Link>
      )}
    </section>
  );
}
