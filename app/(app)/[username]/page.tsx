import { Suspense } from "react";
import { Composer } from "@/components/feed/Composer";
import { Feed } from "@/components/feed/Feed";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { ProfilePostTools } from "@/components/feed/ProfilePostTools";
import { loadProfile } from "@/components/profile/data";
import { card, FriendsCard, PersonalDetails, PhotosCard } from "@/components/profile/IntroCards";
import { profileSource } from "@/lib/feed";

type Props = { params: Promise<{ username: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

async function ProfileAll({ params, searchParams }: Props) {
  const { viewer, profile, own, friends } = await loadProfile((await params).username);
  const source = profileSource(profile.id, await searchParams);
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
          <ProfilePostTools userId={profile.id} own={own} firstName={profile.firstName} filters={source} />
        </section>
        <Suspense fallback={<FeedSkeleton />}>
          <Feed source={source} />
        </Suspense>
      </div>
    </div>
  );
}

export default function ProfilePage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <ProfileAll params={params} searchParams={searchParams} />
    </Suspense>
  );
}
