import Image from "next/image";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { PinIcon } from "@/components/icons";
import { suggestions } from "@/lib/friends";
import { loadProfile, shortPlace } from "./data";
import { EditProfile } from "./EditProfile";
import { PeopleYouMayKnow } from "./PeopleYouMayKnow";
import { PhotoButton } from "./PhotoButton";
import { OwnActions, ProfileActions } from "./ProfileActions";
import { ProfileTabs } from "./ProfileTabs";

export async function ProfileHeader({ username }: { username: string }) {
  const { viewer, profile, own, rel, count, mutual, friends, story } = await loadProfile(username);
  const people = own ? await suggestions(viewer.id, 12) : [];
  return (
    <div className="relative bg-card shadow-card">
      {profile.cover && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] overflow-hidden" aria-hidden>
          <Image src={profile.cover} alt="" fill sizes="100vw" className="scale-110 object-cover opacity-50 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-card" />
        </div>
      )}
      <div className="relative mx-auto max-w-[1250px]">
        {profile.cover && (
          <div className="relative aspect-[1250/332] w-full overflow-hidden rounded-b-lg bg-btn">
            <Image src={profile.cover} alt={`${profile.name}'s cover photo`} fill sizes="1250px" priority className="object-cover" />
            {own && <PhotoButton kind="cover" label="Edit cover photo" className="absolute bottom-4 right-4 h-9 rounded-md px-3 text-[15px]" />}
          </div>
        )}
        <div className="mx-auto max-w-[1190px] px-4">
          <div className="flex flex-col items-center gap-4 pb-6 pt-8 md:flex-row md:items-start md:gap-6">
            <div className="relative shrink-0">
              {story ? (
                <Link href={`/stories/${profile.id}`} aria-label={`View ${profile.firstName}'s story`}>
                  <Avatar user={profile} size={168} story />
                </Link>
              ) : (
                <Avatar user={profile} size={168} className="ring-4 ring-card" />
              )}
              {own && <PhotoButton kind="avatar" className="absolute bottom-2 right-1 h-9 w-9" />}
            </div>
            <div className="min-w-0 flex-1 text-center md:pt-9 md:text-left">
              <h1 className="text-[32px] font-bold leading-tight">{profile.name}</h1>
              <p className="mt-1 text-[15px] font-semibold">
                <Link href={`/${profile.username}/friends`} className="hover:underline">
                  {count} friend{count === 1 ? "" : "s"}
                </Link>
                {!own && mutual.count > 0 && (
                  <>
                    {" · "}
                    <Link href={`/${profile.username}/friends`} className="hover:underline">
                      {mutual.count} mutual
                    </Link>
                  </>
                )}
              </p>
              {profile.city && (
                <p className="mt-1 flex items-center justify-center gap-1 text-[15px] font-medium md:justify-start">
                  <PinIcon width={16} height={16} />
                  {shortPlace(profile.city)}
                </p>
              )}
              {!own && friends.length > 0 && (
                <div className="mt-3 flex justify-center md:justify-start">
                  {friends.slice(0, 12).map((f, i) => (
                    <Link key={f.id} href={`/${f.username}`} title={f.name} className={i ? "-ml-1.5" : ""}>
                      <Avatar user={f} size={32} className="ring-2 ring-card" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div className="md:pt-12">
              {own ? (
                <OwnActions edit={<EditProfile details={profile} friends={friends.map(({ id, name }) => ({ id, name }))} />} />
              ) : (
                <ProfileActions userId={profile.id} rel={rel} firstName={profile.firstName} />
              )}
            </div>
          </div>
          {own && <PeopleYouMayKnow items={people} togglable />}
          <div className="border-t border-divider" />
          <ProfileTabs username={profile.username} own={own} />
        </div>
      </div>
    </div>
  );
}

export function ProfileHeaderFallback() {
  return (
    <div className="bg-card shadow-card">
      <div className="mx-auto flex max-w-[1190px] items-center gap-6 px-4 pb-6 pt-8">
        <span className="h-[168px] w-[168px] rounded-full bg-btn" />
        <div className="space-y-3">
          <span className="block h-7 w-64 rounded-full bg-btn" />
          <span className="block h-4 w-32 rounded-full bg-btn" />
        </div>
      </div>
      <div className="h-[60px]" />
    </div>
  );
}
