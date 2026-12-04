import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { PrivateNotice } from "@/components/groups/AboutCard";
import { loadGroup } from "@/components/groups/load";
import { groupMedia } from "@/lib/groups";

type Props = { params: Promise<{ slug: string }> };

async function Media({ params }: Props) {
  const { group } = await loadGroup(params);
  if (!group.canSee) return <PrivateNotice />;
  const media = await groupMedia(group.id, 120);
  return (
    <section className="rounded-lg bg-card p-4 shadow-card">
      <h2 className="text-[20px] font-bold">Photos</h2>
      {media.length ? (
        <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-2">
          {media.map((m) => (
            <Link key={m.id} href={`/photo/${m.id}`} className="relative aspect-square overflow-hidden rounded-lg bg-btn">
              <Image src={m.url} alt="" fill sizes="200px" className="object-cover transition-opacity hover:opacity-90" />
            </Link>
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-[17px] font-semibold text-muted">No photos to show</p>
      )}
    </section>
  );
}

export default function GroupMedia({ params }: Props) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Media params={params} />
    </Suspense>
  );
}
