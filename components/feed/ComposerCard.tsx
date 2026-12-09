"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { FeelingColor, LifeUpdateColor, LiveVideoColor, PhotoColor, TagPeopleColor } from "@/components/icons";
import { PageAvatar } from "@/components/pages/PageAvatar";
import type { UserCard } from "@/lib/users";
import { CreatePost, type PostAs, type PostPlace, type Start } from "./CreatePost";
import { useMe } from "./me";

const labeled = "flex h-10 flex-1 items-center justify-center gap-2 rounded-lg text-[15px] font-semibold text-muted hover:bg-hover";

function Labeled({ icon, label, onClick, href }: { icon: ReactNode; label: string; onClick?: () => void; href?: string }) {
  if (href)
    return (
      <Link href={href} className={labeled}>
        {icon}
        {label}
      </Link>
    );
  return (
    <button type="button" onClick={onClick} className={labeled}>
      {icon}
      {label}
    </button>
  );
}

export function ComposerCard({
  target,
  group,
  page,
  profile,
  className = "mb-4",
}: {
  target: UserCard | null;
  group?: PostPlace | null;
  page?: PostAs | null;
  profile?: boolean;
  className?: string;
}) {
  const me = useMe();
  const [open, setOpen] = useState<Start | null>(null);
  const prompt = page
    ? "What's on your mind?"
    : group
    ? "Write something..."
    : target
      ? `Write something to ${target.firstName}...`
      : profile
        ? "What's on your mind?"
        : `What's on your mind, ${me.firstName}?`;
  const icon = "grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-hover";

  return (
    <div className={`rounded-lg bg-card px-4 py-3 shadow-card ${className}`}>
      <div className="flex items-center gap-2">
        {page ? <PageAvatar page={page} size={40} /> : <Avatar user={me} size={40} />}
        <button type="button" onClick={() => setOpen("text")} className="h-10 min-w-0 flex-1 truncate rounded-full bg-input px-3 text-left text-[17px] text-muted hover:bg-press">
          {prompt}
        </button>
        {!profile && !target && !group && !page && (
          <>
            <Link href="/live/producer" title="Live video" className={icon}>
              <LiveVideoColor width={24} height={24} />
            </Link>
            <button type="button" title="Photo/video" onClick={() => setOpen("photo")} className={icon}>
              <PhotoColor width={24} height={24} />
            </button>
            <button type="button" title="Feeling/activity" onClick={() => setOpen("feeling")} className={icon}>
              <FeelingColor width={24} height={24} />
            </button>
          </>
        )}
      </div>
      {(profile || target || group || page) && (
        <div className="mt-3 flex gap-1 border-t border-line pt-2">
          {page ? (
            <>
              <Labeled icon={<PhotoColor width={24} height={24} />} label="Photo/video" onClick={() => setOpen("photo")} />
              <Labeled icon={<FeelingColor width={24} height={24} />} label="Feeling/activity" onClick={() => setOpen("feeling")} />
            </>
          ) : target || group ? (
            <>
              <Labeled icon={<PhotoColor width={24} height={24} />} label="Photo/video" onClick={() => setOpen("photo")} />
              <Labeled icon={<TagPeopleColor width={24} height={24} />} label="Tag people" onClick={() => setOpen("tags")} />
              <Labeled icon={<FeelingColor width={24} height={24} />} label="Feeling/activity" onClick={() => setOpen("feeling")} />
            </>
          ) : (
            <>
              <Labeled icon={<LiveVideoColor width={24} height={24} />} label="Live video" href="/live/producer" />
              <Labeled icon={<PhotoColor width={24} height={24} />} label="Photo/video" onClick={() => setOpen("photo")} />
              <Labeled icon={<LifeUpdateColor width={24} height={24} />} label="Life update" onClick={() => setOpen("life")} />
            </>
          )}
        </div>
      )}
      {open && <CreatePost start={open} target={target} group={group} page={page} onClose={() => setOpen(null)} />}
    </div>
  );
}

export function ComposerSkeleton() {
  return (
    <div className="mb-4 flex animate-pulse items-center gap-2 rounded-lg bg-card px-4 py-3 shadow-card">
      <div className="h-10 w-10 rounded-full bg-btn" />
      <div className="h-10 flex-1 rounded-full bg-btn" />
    </div>
  );
}
