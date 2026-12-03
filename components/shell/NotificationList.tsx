"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { RequestButtons } from "@/components/friends/RequestButtons";
import { RelationshipButtons } from "@/components/profile/RelationshipButtons";
import type { Notification } from "@/lib/notifications";
import { fbAgo } from "@/lib/time";
import { readNotification } from "./notification-actions";

const quote = (text: string | null) => (text ? `: "${text.length > 60 ? `${text.slice(0, 60)}…` : text}"` : ".");

function message(n: Notification) {
  const owner = n.postOwner?.name;
  switch (n.type) {
    case "friend_request": return " sent you a friend request.";
    case "friend_accept": return " accepted your friend request.";
    case "post_reaction": return ` reacted to your post${quote(n.postText)}`;
    case "post_comment": return ` commented on your post${quote(n.commentText)}`;
    case "comment_reply": return ` replied to your comment${owner ? ` on ${owner}'s post` : ""}${quote(n.commentText)}`;
    case "comment_reaction": return ` reacted to your comment${quote(n.commentText)}`;
    case "tag": return " tagged you in a post.";
    case "timeline_post": return " posted on your profile.";
    case "share": return " shared your post.";
    case "birthday": return "";
    case "relationship_request": return " added you to their relationship status.";
    case "relationship_accept": return " confirmed your relationship.";
    default: return ".";
  }
}

const them = (gender: string) => (gender === "male" ? "him" : gender === "female" ? "her" : "them");

function href(n: Notification) {
  if (n.type === "birthday") return "/events/birthdays";
  if (n.postId && n.postOwner) return `/${n.postOwner.username}/posts/${n.postId}`;
  return `/${n.actor.username}`;
}

function TypeBadge({ n }: { n: Notification }) {
  const wrap = "absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full ring-2 ring-card";
  if (n.reaction && (n.type === "post_reaction" || n.type === "comment_reaction")) {
    return <Image src={`/reactions/${n.reaction}.svg`} alt={n.reaction} width={28} height={28} className="absolute -bottom-1 -right-1 rounded-full ring-2 ring-card" />;
  }
  if (n.type === "birthday") {
    return (
      <span className={`${wrap} bg-[#f3425f]`}>
        <svg viewBox="0 0 20 20" width="15" height="15" fill="#fff" aria-hidden>
          <path d="M7 2.5c1.1 0 2.2.7 3 1.7.8-1 1.9-1.7 3-1.7a2.5 2.5 0 0 1 2.2 3.7H17a1.5 1.5 0 0 1 1.5 1.5v1.6H11V6h-2v3.3H1.5V7.7A1.5 1.5 0 0 1 3 6.2h1.8A2.5 2.5 0 0 1 7 2.5zM2.5 10.8H9V17H4a1.5 1.5 0 0 1-1.5-1.5zm8.5 0h6.5v4.7A1.5 1.5 0 0 1 16 17h-5z" />
        </svg>
      </span>
    );
  }
  const color = n.type === "post_comment" || n.type === "comment_reply" ? "bg-[#45bd62]" : "bg-blue";
  const path =
    n.type === "post_comment" || n.type === "comment_reply"
      ? "M10 3C5.6 3 2 6 2 9.8c0 2 1 3.8 2.6 5l-.4 2.6c-.1.5.4.8.8.6l3-1.6c.6.1 1.3.2 2 .2 4.4 0 8-3 8-6.8S14.4 3 10 3z"
      : n.type === "share"
        ? "M11 4v3.2C5.6 7.8 3 11.2 3 16c1.6-2.6 4-3.8 8-3.9V15l6-5.5z"
        : n.type === "tag" || n.type === "timeline_post"
          ? "M3 4h7.6l6.4 6.4-6.6 6.6L4 10.6zm3 2.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z"
          : "M10 3a3.3 3.3 0 1 1 0 6.6A3.3 3.3 0 0 1 10 3zM4 16.2c0-3 2.4-5 6-5s6 2 6 5V17H4z";
  return (
    <span className={`${wrap} ${color}`}>
      <svg viewBox="0 0 20 20" width="16" height="16" fill="#fff" aria-hidden>
        <path d={path} />
      </svg>
    </span>
  );
}

export function NotificationRow({ n, onOpen }: { n: Notification; onOpen?: () => void }) {
  const router = useRouter();
  const [read, setRead] = useState(n.read);
  return (
    <div
      role="link"
      tabIndex={0}
      onClick={() => {
        setRead(true);
        readNotification(n.id);
        onOpen?.();
        router.push(href(n));
      }}
      className="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-hover"
    >
      <span className="relative shrink-0">
        <Avatar user={n.actor} size={56} />
        <TypeBadge n={n} />
      </span>
      <div className="min-w-0 flex-1">
        <p className={`text-[15px] leading-5 ${read ? "text-muted" : "text-text"}`}>
          {n.type === "birthday" ? (
            <>
              Today is <b className={`font-semibold ${read ? "" : "text-text"}`}>{n.actor.name}</b>&apos;s birthday. Help {them(n.actor.gender)} celebrate!
            </>
          ) : (
            <>
              <b className={`font-semibold ${read ? "" : "text-text"}`}>{n.actor.name}</b>
              {message(n)}
            </>
          )}
        </p>
        <p className={`mt-0.5 text-[13px] ${read ? "text-muted" : "font-semibold text-link"}`}>{fbAgo(n.at)}</p>
        {n.type === "relationship_request" && n.pending && (
          <div onClick={(e) => e.stopPropagation()} className="max-w-[260px]">
            <RelationshipButtons fromId={n.actor.id} />
          </div>
        )}
        {n.type === "friend_request" && n.pending && (
          <div onClick={(e) => e.stopPropagation()} className="max-w-[260px]">
            <RequestButtons fromId={n.actor.id} />
          </div>
        )}
      </div>
      {!read && <span className="h-3 w-3 shrink-0 rounded-full bg-link" />}
    </div>
  );
}

export function NotificationSections({ list, onOpen, seeAll }: { list: Notification[]; onOpen?: () => void; seeAll?: boolean }) {
  const fresh = list.filter((n) => !n.read);
  const earlier = list.filter((n) => n.read);
  if (!list.length) return <p className="py-10 text-center text-[17px] font-semibold text-muted">You have no notifications</p>;
  return (
    <>
      {fresh.length > 0 && (
        <div className="flex items-center justify-between px-2 pb-1 pt-2">
          <h3 className="text-[17px] font-semibold">New</h3>
          {seeAll && (
            <Link href="/notifications" onClick={onOpen} className="rounded-md px-2 py-1 text-[15px] text-link hover:bg-hover">
              See all
            </Link>
          )}
        </div>
      )}
      {fresh.map((n) => (
        <NotificationRow key={n.id} n={n} onOpen={onOpen} />
      ))}
      {earlier.length > 0 && <h3 className="px-2 pb-1 pt-3 text-[17px] font-semibold">Earlier</h3>}
      {earlier.map((n) => (
        <NotificationRow key={n.id} n={n} onOpen={onOpen} />
      ))}
    </>
  );
}
