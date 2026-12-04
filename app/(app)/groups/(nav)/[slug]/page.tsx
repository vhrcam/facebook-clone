import { Suspense } from "react";
import { ComposerSkeleton } from "@/components/feed/ComposerCard";
import { Composer } from "@/components/feed/Composer";
import { Feed } from "@/components/feed/Feed";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { AboutCard, MediaCard, PrivateNotice } from "@/components/groups/AboutCard";
import { loadGroup } from "@/components/groups/load";
import { groupMedia, markVisited } from "@/lib/groups";

type Props = { params: Promise<{ slug: string }> };

async function Discussion({ params }: Props) {
  const { me, group } = await loadGroup(params);
  const member = group.membership === "admin" || group.membership === "member";
  if (member) await markVisited(group.id, me.id);
  const media = group.canSee ? await groupMedia(group.id, 9) : [];
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-center">
      <div className="w-full min-w-0 lg:max-w-[680px] lg:flex-1">
        {group.canSee ? (
          <>
            {member && (
              <Suspense fallback={<ComposerSkeleton />}>
                <Composer groupId={group.id} />
              </Suspense>
            )}
            <Suspense fallback={<FeedSkeleton />}>
              <Feed source={{ kind: "group", groupId: group.id }} />
            </Suspense>
          </>
        ) : (
          <PrivateNotice />
        )}
      </div>
      <aside className="order-first w-full space-y-4 lg:sticky lg:top-[72px] lg:order-none lg:w-[360px] lg:shrink-0">
        <AboutCard group={group} />
        {media.length > 0 && <MediaCard slug={group.slug} media={media} />}
      </aside>
    </div>
  );
}

export default function GroupDiscussion({ params }: Props) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Discussion params={params} />
    </Suspense>
  );
}
