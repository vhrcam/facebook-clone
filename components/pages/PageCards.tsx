import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import type { PageCard, SuggestedPage } from "@/lib/pages";
import { FollowButton } from "./FollowButton";
import { followersText, friendsFollowText, pageHref } from "./format";
import { PageAvatar } from "./PageAvatar";

export function DiscoverCard({ page }: { page: SuggestedPage }) {
  const friends = friendsFollowText(
    page.friends.map((f) => f.firstName),
    page.friendCount,
  );
  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-card shadow-card">
      <Link href={pageHref(page.slug)} className="relative block aspect-[16/7] bg-btn" tabIndex={-1}>
        {page.cover && <Image src={page.cover} alt="" fill sizes="(min-width: 1024px) 340px, 100vw" className="object-cover" />}
      </Link>
      <div className="flex flex-1 flex-col px-3 pb-3">
        <Link href={pageHref(page.slug)} className="-mt-9 block w-fit rounded-full ring-4 ring-card">
          <PageAvatar page={page} size={72} />
        </Link>
        <Link href={pageHref(page.slug)} className="mt-2 truncate text-[17px] font-semibold leading-5 hover:underline">
          {page.name}
        </Link>
        <p className="truncate text-[13px] text-muted">
          {page.category} · {followersText(page.followers)}
        </p>
        {friends && (
          <div className="mt-2 flex items-center gap-2">
            <span className="flex">
              {page.friends.map((f, i) => (
                <Avatar key={f.id} user={f} size={20} className={`ring-2 ring-card ${i ? "-ml-1.5" : ""}`} />
              ))}
            </span>
            <span className="truncate text-[13px] text-muted">{friends}</span>
          </div>
        )}
        <div className="flex-1" />
        <FollowButton pageId={page.id} following={false} className="mt-3 w-full" />
      </div>
    </div>
  );
}

export function PageRow({ page, note, action }: { page: PageCard; note?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-card p-3 shadow-card">
      <Link href={pageHref(page.slug)} tabIndex={-1}>
        <PageAvatar page={page} size={60} />
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={pageHref(page.slug)} className="block truncate text-[17px] font-semibold leading-5 hover:underline">
          {page.name}
        </Link>
        <p className="truncate text-[13px] text-muted">
          {page.category} · {followersText(page.followers)}
        </p>
        {note}
      </div>
      {action}
    </div>
  );
}

export function EmptyCard({ children }: { children: ReactNode }) {
  return <div className="rounded-lg bg-card p-6 text-center text-[15px] text-muted shadow-card">{children}</div>;
}

export function RowsSkeleton() {
  return (
    <div className="space-y-2">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-[84px] rounded-lg bg-card shadow-card" />
      ))}
    </div>
  );
}
