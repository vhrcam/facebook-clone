import Link from "next/link";
import { NoResults } from "@/components/search/NoResults";
import { searchPages } from "@/lib/pages";
import { currentUser } from "@/lib/session";
import { FollowButton } from "./FollowButton";
import { followersText } from "./format";
import { PageAvatar } from "./PageAvatar";

export async function PageResults({ q, limit, seeAll }: { q: string; limit?: number; seeAll?: boolean }) {
  const me = await currentUser();
  const pages = q ? await searchPages(q, me.id, limit ?? 40) : [];
  if (!pages.length) return seeAll ? null : <NoResults />;
  return (
    <section className="rounded-lg bg-card px-4 pb-2 pt-3 shadow-card">
      <h2 className="text-[20px] font-bold">Pages</h2>
      <ul>
        {pages.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-2">
            <Link href={`/p/${p.slug}`} tabIndex={-1}>
              <PageAvatar page={p} size={60} />
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/p/${p.slug}`} className="block truncate text-[17px] font-semibold hover:underline">
                {p.name}
              </Link>
              <p className="truncate text-[13px] text-muted">
                {p.category} · {followersText(p.followers)}
              </p>
            </div>
            {!p.own && <FollowButton pageId={p.id} following={p.following} className="shrink-0" />}
          </li>
        ))}
      </ul>
      {seeAll && (
        <Link
          href={`/search/pages?q=${encodeURIComponent(q)}`}
          className="mb-2 mt-1 flex h-9 items-center justify-center rounded-md bg-btn text-[15px] font-semibold hover:bg-press"
        >
          See all
        </Link>
      )}
    </section>
  );
}
