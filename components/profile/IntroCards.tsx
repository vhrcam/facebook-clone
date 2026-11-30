import Image from "next/image";
import Link from "next/link";
import { Silhouette } from "@/components/Avatar";
import { CakeIcon, HeartIcon, HouseIcon, PinIcon, SchoolIcon, WorkIcon } from "@/components/icons";
import { profilePhotos } from "@/lib/posts";
import { fbDate } from "@/lib/time";
import type { Profile, UserCard } from "@/lib/users";
import { EditProfile } from "./EditProfile";

export const card = "rounded-lg bg-card p-4 shadow-card";

const RELATIONSHIP: Record<string, string> = { in_relationship: "In a relationship with", engaged: "Engaged to", married: "Married to", single: "Single" };

export function relationshipLine(profile: Profile) {
  if (!profile.relationship) return null;
  const text = RELATIONSHIP[profile.relationship] ?? profile.relationship;
  return (
    <span>
      {text}
      {profile.partner && (
        <>
          {" "}
          <Link href={`/${profile.partner.username}`} className="font-semibold hover:underline">
            {profile.partner.name}
          </Link>
        </>
      )}
      {profile.relationshipSince && <span className="block text-[13px] text-muted">Since {fbDate(profile.relationshipSince)}</span>}
    </span>
  );
}

function Detail({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 py-1.5">
      <span className="mt-0.5 shrink-0 text-muted">{icon}</span>
      <span className="text-[15px]">{children}</span>
    </li>
  );
}

export function PersonalDetails({ profile, own }: { profile: Profile; own: boolean }) {
  return (
    <section className={card}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[20px] font-bold">Personal details</h2>
        {own && <EditProfile details={profile} trigger="icon" />}
      </div>
      {profile.bio && <p className="mb-3 border-b border-divider pb-3 text-center text-[15px]">{profile.bio}</p>}
      <ul>
        {profile.work && <Detail icon={<WorkIcon width={22} height={22} />}>{profile.work === "Retired" ? "Retired" : <>Works at <b className="font-semibold">{profile.work.replace(/^.* at /, "")}</b></>}</Detail>}
        {profile.school && <Detail icon={<SchoolIcon width={22} height={22} />}>Studied at <b className="font-semibold">{profile.school}</b></Detail>}
        {profile.city && <Detail icon={<PinIcon width={22} height={22} />}>Lives in <b className="font-semibold">{profile.city}</b></Detail>}
        {profile.hometown && <Detail icon={<HouseIcon width={22} height={22} />}>From <b className="font-semibold">{profile.hometown}</b></Detail>}
        <Detail icon={<CakeIcon width={22} height={22} />}>
          <b className="font-semibold">{fbDate(profile.birthday)}</b>
        </Detail>
        {profile.relationship && <Detail icon={<HeartIcon width={22} height={22} />}>{relationshipLine(profile)}</Detail>}
      </ul>
    </section>
  );
}

export async function PhotosCard({ profile, viewerId }: { profile: Profile; viewerId: string }) {
  const photos = (await profilePhotos(profile.id, viewerId, 9));
  return (
    <section className={card}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[20px] font-bold">Photos</h2>
        <Link href={`/${profile.username}/photos`} className="rounded-md px-2 py-1 text-[15px] text-link hover:bg-hover">
          See all photos
        </Link>
      </div>
      {photos.length ? (
        <div className="grid grid-cols-3 gap-1 overflow-hidden rounded-lg">
          {photos.map((p) => (
            <Link key={p.id} href={`/${profile.username}/posts/${p.postId}`} className="relative aspect-square bg-btn">
              <Image src={p.url} alt="" fill sizes="140px" className="object-cover hover:brightness-95" />
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-[15px] text-muted">No photos to show</p>
      )}
    </section>
  );
}

export function FriendTile({ friend, size = "sm" }: { friend: UserCard; size?: "sm" | "lg" }) {
  return (
    <Link href={`/${friend.username}`} className="group block">
      <span className="relative block aspect-square overflow-hidden rounded-lg bg-btn">
        {friend.avatar ? (
          <Image src={friend.avatar} alt={friend.name} fill sizes="140px" className="object-cover group-hover:brightness-95" />
        ) : (
          <Silhouette className="h-full w-full" />
        )}
      </span>
      <span className={`mt-1 block font-semibold leading-tight group-hover:underline ${size === "sm" ? "text-[13px]" : "text-[15px]"}`}>{friend.name}</span>
    </Link>
  );
}

export function FriendsCard({ profile, friends }: { profile: Profile; friends: UserCard[] }) {
  return (
    <section className={card}>
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-bold">Friends</h2>
        <Link href={`/${profile.username}/friends`} className="rounded-md px-2 py-1 text-[15px] text-link hover:bg-hover">
          See all friends
        </Link>
      </div>
      <p className="mb-3 text-[17px] text-muted">{friends.length} friends</p>
      <div className="grid grid-cols-3 gap-x-3 gap-y-3">
        {friends.slice(0, 9).map((f) => (
          <FriendTile key={f.id} friend={f} />
        ))}
      </div>
    </section>
  );
}
