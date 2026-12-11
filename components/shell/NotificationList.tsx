"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { RequestButtons } from "@/components/friends/RequestButtons";
import { InviteRsvp } from "@/components/events/InviteRsvp";
import { InviteButtons } from "@/components/groups/InviteButtons";
import { RequestActions } from "@/components/groups/RequestActions";
import { PageInviteButtons } from "@/components/pages/FollowButton";
import { RelationshipButtons } from "@/components/profile/RelationshipButtons";
import type { Notification } from "@/lib/notifications";
import { fbAgo } from "@/lib/time";
import { Dropdown } from "@/components/groups/Dropdown";
import { DotsIcon } from "@/components/icons";
import { deleteNotification, readNotification, unreadNotification } from "./notification-actions";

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
    case "memory": return "";
    case "relationship_request": return " added you to their relationship status.";
    case "relationship_accept": return " confirmed your relationship.";
    case "live": return `${n.liveNow ? " is live now" : " was live"}${quote(n.postText)}`;
    default: return ".";
  }
}

function eventMessage(n: Notification, bold: string) {
  const name = <b className={bold}>{n.event?.name ?? "an event"}</b>;
  return n.type === "event_invite" ? <> invited you to {name}.</> : <> is going to your event {name}.</>;
}

function groupMessage(n: Notification, bold: string) {
  const name = <b className={bold}>{n.group?.name ?? "a group"}</b>;
  switch (n.type) {
    case "group_invite": return <> invited you to join {name}.</>;
    case "group_request": return <> asked to join {name}.</>;
    case "group_approved": return <> approved your request to join {name}.</>;
    case "group_post": return <> posted in {name}{quote(n.postText)}</>;
    default: return null;
  }
}

function pageMessage(n: Notification, bold: string) {
  const name = <b className={bold}>{n.page?.name ?? "a Page"}</b>;
  return n.type === "page_invite" ? <> invited you to follow {name}.</> : <> started following your Page {name}.</>;
}

const them = (gender: string) => (gender === "male" ? "him" : gender === "female" ? "her" : "them");

function href(n: Notification) {
  if (n.type === "birthday") return "/events/birthdays";
  if (n.type === "memory") return "/memories";
  if (n.group && n.type === "group_request") return `/groups/${n.group.slug}/requests`;
  if (n.group && (n.type === "group_invite" || n.type === "group_approved")) return `/groups/${n.group.slug}`;
  if (n.event) return `/events/${n.event.id}`;
  if (n.page) return n.type === "page_follow" ? `/p/${n.page.slug}/followers` : `/p/${n.page.slug}`;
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
  if (n.type === "memory") {
    return (
      <span className={`${wrap} bg-blue`}>
        <svg viewBox="0 0 20 20" width="16" height="16" fill="#fff" aria-hidden>
          <path d="M10 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm0 3.25a.9.9 0 0 0-.9.9V10c0 .3.15.58.4.75l2.9 1.95a.9.9 0 1 0 1-1.5L10.9 9.52V6.15a.9.9 0 0 0-.9-.9z" />
        </svg>
      </span>
    );
  }
  if (n.event && n.type.startsWith("event_")) {
    return (
      <span className={`${wrap} bg-[#e41e3f]`}>
        <svg viewBox="0 0 20 20" width="15" height="15" fill="#fff" aria-hidden>
          <path d="M6 1.5a1 1 0 0 1 1 1V3h6v-.5a1 1 0 1 1 2 0V3h1A2.5 2.5 0 0 1 18.5 5.5v10A2.5 2.5 0 0 1 16 18H4a2.5 2.5 0 0 1-2.5-2.5v-10A2.5 2.5 0 0 1 4 3h1v-.5a1 1 0 0 1 1-1zM3.5 8v7.5c0 .3.2.5.5.5h12c.3 0 .5-.2.5-.5V8zm3 2h3v3h-3z" />
        </svg>
      </span>
    );
  }
  if (n.page && n.type.startsWith("page_")) {
    return (
      <span className={`${wrap} bg-[#f7923b]`}>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="#fff" aria-hidden>
          <path d="M4 2.5a1 1 0 0 1 1 1v.3c3.7-1.6 6.6 1.6 11.5-.2a.8.8 0 0 1 1.1.8v8.4a1 1 0 0 1-.6.9c-5.1 2-8.2-1.2-12 .4v7.4a1 1 0 0 1-2 0V3.5a1 1 0 0 1 1-1z" />
        </svg>
      </span>
    );
  }
  if (n.group && n.type.startsWith("group_")) {
    return (
      <span className={`${wrap} bg-blue`}>
        <svg viewBox="0 0 20 20" width="16" height="16" fill="#fff" aria-hidden>
          <path d="M10 3.5a2.75 2.75 0 1 1 0 5.5 2.75 2.75 0 0 1 0-5.5zm-5.75 1.5a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2zm11.5 0a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2zM10 10.25c2.9 0 4.75 1.5 4.75 3.75v1.25c0 .4-.35.75-.75.75H6a.75.75 0 0 1-.75-.75V14c0-2.25 1.85-3.75 4.75-3.75zm-5.9.45c.5 0 .95.05 1.35.15A4.8 4.8 0 0 0 4.25 14v.75H1.6a.6.6 0 0 1-.6-.6v-.65c0-1.65 1.25-2.8 3.1-2.8zm11.8 0c1.85 0 3.1 1.15 3.1 2.8v.65a.6.6 0 0 1-.6.6h-2.65V14c0-1.25-.45-2.3-1.2-3.15.4-.1.85-.15 1.35-.15z" />
        </svg>
      </span>
    );
  }
  if (n.type === "live") {
    return (
      <span className={`${wrap} bg-[#e41e3f]`}>
        <svg viewBox="0 0 20 20" width="15" height="15" fill="#fff" aria-hidden>
          <path d="M2 6.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zm12.5 1.6 2.7-1.8a.8.8 0 0 1 1.3.7v6a.8.8 0 0 1-1.3.7l-2.7-1.8z" />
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
  const [removed, setRemoved] = useState(false);
  if (removed) return null;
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
      className="group/row relative flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-hover"
    >
      <div onClick={(e) => e.stopPropagation()} className="absolute right-8 top-1/2 z-10 -translate-y-1/2 opacity-0 transition-opacity focus-within:opacity-100 group-hover/row:opacity-100">
        <Dropdown
          label="Manage notification"
          button={<DotsIcon width={18} height={18} />}
          className="grid h-9 w-9 place-items-center rounded-full bg-card text-muted shadow-card hover:bg-hover"
          items={[
            read
              ? {
                  label: "Mark as unread",
                  onSelect: () => {
                    setRead(false);
                    unreadNotification(n.id);
                  },
                }
              : {
                  label: "Mark as read",
                  onSelect: () => {
                    setRead(true);
                    readNotification(n.id);
                  },
                },
            {
              label: "Remove this notification",
              onSelect: () => {
                setRemoved(true);
                deleteNotification(n.id);
              },
            },
          ]}
        />
      </div>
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
          ) : n.type === "memory" ? (
            <>You have memories to look back on today.</>
          ) : (
            <>
              <b className={`font-semibold ${read ? "" : "text-text"}`}>{n.actor.name}</b>
              {n.type.startsWith("group_")
                ? groupMessage(n, `font-semibold ${read ? "" : "text-text"}`)
                : n.type.startsWith("event_")
                  ? eventMessage(n, `font-semibold ${read ? "" : "text-text"}`)
                  : n.type.startsWith("page_")
                    ? pageMessage(n, `font-semibold ${read ? "" : "text-text"}`)
                    : message(n)}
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
        {n.type === "group_invite" && n.pending && n.group && (
          <div onClick={(e) => e.stopPropagation()} className="max-w-[260px]">
            <InviteButtons groupId={n.group.id} />
          </div>
        )}
        {n.type === "page_invite" && n.pending && n.page && (
          <div onClick={(e) => e.stopPropagation()} className="max-w-[260px]">
            <PageInviteButtons pageId={n.page.id} />
          </div>
        )}
        {n.type === "event_invite" && n.pending && n.event && (
          <div onClick={(e) => e.stopPropagation()} className="max-w-[260px]">
            <InviteRsvp eventId={n.event.id} />
          </div>
        )}
        {n.type === "group_request" && n.pending && n.group && (
          <div onClick={(e) => e.stopPropagation()} className="mt-2">
            <RequestActions groupId={n.group.id} userId={n.actor.id} />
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
