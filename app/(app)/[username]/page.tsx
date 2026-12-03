import { Suspense } from "react";
import { Composer } from "@/components/feed/Composer";
import { Feed } from "@/components/feed/Feed";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { loadProfile } from "@/components/profile/data";
import { card, FriendsCard, PersonalDetails, PhotosCard } from "@/components/profile/IntroCards";

type Props = { params: Promise<{ username: string }> };

async function ProfileAll({ params }: Props) {
  const { viewer, profile, own, friends } = await loadProfile((await params).username);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]">
      <div className="space-y-4 lg:sticky lg:top-[72px] lg:self-start">
        <PersonalDetails profile={profile} own={own} friends={friends} />
        <PhotosCard profile={profile} viewerId={viewer.id} />
        <FriendsCard profile={profile} friends={friends} />
      </div>
      <div className="min-w-0 space-y-4">
        <Composer targetId={profile.id} profile className="" />
        <section className={`${card} flex items-center justify-between py-3`}>
          <h2 className="text-[20px] font-bold">Posts</h2>
          <div className="flex gap-2">
            <button className="h-9 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press">Filters</button>
            {own && <button className="h-9 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press">Manage posts</button>}
          </div>
        </section>
        <Suspense fallback={<FeedSkeleton />}>
          <Feed source={{ kind: "profile", userId: profile.id }} />
        </Suspense>
      </div>
    </div>
  );
}

export default function ProfilePage({ params }: Props) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <ProfileAll params={params} />
    </Suspense>
  );
}
