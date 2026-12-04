import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ClockIcon, GlobeIcon, LockIcon } from "@/components/icons";
import type { Group } from "@/lib/groups";

const card = "rounded-lg bg-card p-4 shadow-card";

function EyeIcon() {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden>
      <path d="M10 4c4.1 0 7.1 2.8 8.4 5.4.2.4.2.8 0 1.2C17.1 13.2 14.1 16 10 16s-7.1-2.8-8.4-5.4a1.3 1.3 0 0 1 0-1.2C2.9 6.8 5.9 4 10 4zm0 2.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm0 2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z" />
    </svg>
  );
}

function Row({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="mt-4 flex gap-3">
      <span className="mt-0.5 shrink-0 text-icon">{icon}</span>
      <div>
        <p className="text-[17px] font-semibold leading-5">{title}</p>
        <p className="mt-0.5 text-[15px] text-muted">{children}</p>
      </div>
    </div>
  );
}

export const createdOn = (ms: number) => new Date(ms).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export function AboutCard({ group, full }: { group: Group; full?: boolean }) {
  const isPrivate = group.privacy === "private";
  return (
    <section className={card}>
      <h2 className="text-[20px] font-bold">{full ? "About this group" : "About"}</h2>
      {group.description && <p className={`mt-3 whitespace-pre-line text-[15px] ${full ? "" : "line-clamp-4"}`}>{group.description}</p>}
      <Row icon={isPrivate ? <LockIcon width={20} height={20} /> : <GlobeIcon width={20} height={20} />} title={isPrivate ? "Private" : "Public"}>
        {isPrivate ? "Only members can see who's in the group and what they post." : "Anyone can see who's in the group and what they post."}
      </Row>
      <Row icon={<EyeIcon />} title="Visible">
        Anyone can find this group.
      </Row>
      <Row icon={<ClockIcon width={20} height={20} />} title="History">
        Group created on {createdOn(group.createdAt)}.
      </Row>
      {!full && (
        <Link href={`/groups/${group.slug}/about`} className="mt-4 flex h-9 items-center justify-center rounded-md bg-btn text-[15px] font-semibold hover:bg-press">
          Learn more
        </Link>
      )}
    </section>
  );
}

export function MediaCard({ slug, media }: { slug: string; media: { id: string; url: string }[] }) {
  return (
    <section className={card}>
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-bold">Recent media</h2>
        <Link href={`/groups/${slug}/media`} className="rounded-md px-2 py-1 text-[15px] text-link hover:bg-hover">
          See all
        </Link>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1 overflow-hidden rounded-lg">
        {media.map((m) => (
          <Link key={m.id} href={`/photo/${m.id}`} className="relative aspect-square bg-btn">
            <Image src={m.url} alt="" fill sizes="120px" className="object-cover" />
          </Link>
        ))}
      </div>
    </section>
  );
}

export function PrivateNotice() {
  return (
    <section className={`${card} flex flex-col items-center py-10 text-center`}>
      <span className="grid h-16 w-16 place-items-center rounded-full bg-btn text-icon">
        <LockIcon width={28} height={28} />
      </span>
      <h2 className="mt-4 text-[20px] font-bold">This group is private</h2>
      <p className="mt-1 text-[15px] text-muted">Join this group to view or participate in discussions.</p>
    </section>
  );
}
