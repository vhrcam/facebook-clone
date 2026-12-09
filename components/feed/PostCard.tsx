"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { GroupThumb } from "@/components/groups/GroupsNav";
import { GroupsIcon } from "@/components/groups/icons";
import { LivePlayer } from "@/components/livevideo/LivePlayer";
import { NameLink } from "@/components/NameLink";
import { PageAvatar } from "@/components/pages/PageAvatar";
import { AudienceFriendsIcon, CloseIcon, GlobeIcon, LockIcon } from "@/components/icons";
import type { Audience, Post, PostBody, PostGroup, PostPage } from "@/lib/posts";
import { hidePost, reactToPost } from "./actions";
import { CommentGate, CommentThread } from "./Comments";
import { fbFull, fbTime } from "@/lib/time";
import type { UserCard } from "@/lib/users";
import { backgroundOf } from "./backgrounds";
import { feelingEmoji } from "./feelings";
import { lifeDate, lifeKind, type LifeEvent } from "./lifeEvents";
import { CommentIcon, HideIcon, LikeIcon, LikeSolid, ShareIcon } from "./icons";
import { PhotoGrid } from "./PhotoGrid";
import { PostMenu } from "./PostMenu";
import { ReactorsButton } from "./Reactors";
import { ShareButton } from "./Share";
import { reactionIcon, reactionOf, type ReactionSummary, type ReactionType } from "./reactions";
import { ReactionButton } from "./ReactionPicker";
import { patchPost, refreshPost, useLivePost } from "./store";

export const postHref = (p: { id: string; author: { username: string }; group?: { slug: string } | null; page?: { slug: string } | null }) =>
  p.page ? `/p/${p.page.slug}/posts/${p.id}` : p.group ? `/groups/${p.group.slug}/posts/${p.id}` : `/${p.author.username}/posts/${p.id}`;

export const compact = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);

const his = (gender: string) => (gender === "male" ? "his" : gender === "female" ? "her" : "their");

const AUDIENCE: Record<Audience, { label: string; Icon: typeof GlobeIcon }> = {
  public: { label: "Public", Icon: GlobeIcon },
  friends: { label: "Friends", Icon: AudienceFriendsIcon },
  only_me: { label: "Only me", Icon: LockIcon },
};

export function AudienceIcon({ audience, size = 12 }: { audience: Audience; size?: number }) {
  const { label, Icon } = AUDIENCE[audience] ?? AUDIENCE.friends;
  return (
    <span title={`Shared with ${label}`} className="inline-flex">
      <Icon width={size} height={size} />
    </span>
  );
}

function GroupPrivacyIcon({ group }: { group: PostGroup }) {
  const Icon = group.privacy === "public" ? GlobeIcon : GroupsIcon;
  return (
    <span title={group.privacy === "public" ? "Shared with Public group" : `Shared with Members of ${group.name}`} className="inline-flex">
      <Icon width={12} height={12} />
    </span>
  );
}

function Byline({ post, inGroup, className = "" }: { post: PostBody; inGroup?: boolean; className?: string }) {
  const group = inGroup ? null : post.group;
  if (post.page)
    return (
      <>
        <Link href={`/p/${post.page.slug}`} className="shrink-0">
          <PageAvatar page={post.page} size={40} />
        </Link>
        <div className={`min-w-0 ${className}`}>
          <span className="leading-5">
            <Link href={`/p/${post.page.slug}`} className="text-[15px] font-semibold hover:underline">
              {post.page.name}
            </Link>
            {(post.feeling || post.place) && (
              <>
                {" is "}
                {post.feeling && `${feelingEmoji(post.feeling)} feeling ${post.feeling}`}
                {post.place && <AtPlace place={post.place} joined={!!post.feeling} />}.
              </>
            )}
          </span>
          <div className="mt-0.5 flex items-center gap-1 text-[13px] leading-4 text-muted">
            <Stamp at={post.createdAt} href={postHref(post)} />
            <span>·</span>
            <AudienceIcon audience="public" />
          </div>
        </div>
      </>
    );
  return (
    <>
      {group ? (
        <span className="relative shrink-0">
          <Link href={`/groups/${group.slug}`} className="flex">
            <GroupThumb cover={group.cover} name={group.name} size={40} />
          </Link>
          <Link href={`/${post.author.username}`} className="absolute -right-1.5 -bottom-1.5 flex rounded-full border-2 border-card">
            <Avatar user={post.author} size={22} />
          </Link>
        </span>
      ) : (
        <Link href={`/${post.author.username}`} className="shrink-0">
          <Avatar user={post.author} size={40} />
        </Link>
      )}
      <div className={`min-w-0 ${className}`}>
        {group ? (
          <Link href={`/groups/${group.slug}`} className="text-[15px] leading-5 font-semibold hover:underline">
            {group.name}
          </Link>
        ) : (
          <Headline post={post} />
        )}
        <div className="mt-0.5 flex items-center gap-1 text-[13px] leading-4 text-muted">
          {group && (
            <>
              <NameLink user={post.author} className="text-muted!" />
              <span>·</span>
            </>
          )}
          <Stamp at={post.createdAt} href={postHref(post)} />
          <span>·</span>
          {post.group ? <GroupPrivacyIcon group={post.group} /> : <AudienceIcon audience={post.audience} />}
        </div>
      </div>
    </>
  );
}

export function Stamp({ at, href }: { at: number; href: string }) {
  return (
    <Link href={href} scroll={false} title={fbFull(at)} className="hover:underline" suppressHydrationWarning>
      {fbTime(at)}
    </Link>
  );
}

function TagList({ tags }: { tags: UserCard[] }) {
  if (tags.length < 3)
    return tags.map((t, i) => (
      <span key={t.id}>
        {i > 0 && " and "}
        <NameLink user={t} />
      </span>
    ));
  return (
    <>
      <NameLink user={tags[0]} /> and{" "}
      <span className="cursor-pointer font-semibold hover:underline" title={tags.slice(1).map((t) => t.name).join("\n")}>
        {tags.length - 1} others
      </span>
    </>
  );
}

function AtPlace({ place, joined }: { place: PostPage; joined: boolean }) {
  return (
    <>
      {joined ? " at " : "at "}
      <Link href={`/p/${place.slug}`} className="font-semibold hover:underline">
        {place.name}
      </Link>
    </>
  );
}

export function Headline({ post }: { post: PostBody }) {
  const { author, target, tags, feeling, kind, place } = post;
  const doing = feeling || tags.length > 0 || place;
  return (
    <span className="leading-5">
      <NameLink user={author} />
      {target && (
        <>
          <span className="mx-1 text-[11px] text-muted">▶</span>
          <NameLink user={target} />
        </>
      )}
      {kind === "avatar" && ` updated ${his(author.gender)} profile picture.`}
      {kind === "cover" && ` updated ${his(author.gender)} cover photo.`}
      {kind === "live" && post.live && (post.live.status === "live" ? " is live now." : " was live.")}
      {kind !== "avatar" && kind !== "cover" && kind !== "live" && doing && (
        <>
          {" is "}
          {feeling && `${feelingEmoji(feeling)} feeling ${feeling}`}
          {tags.length > 0 && (
            <>
              {feeling ? " with " : "with "}
              <TagList tags={tags} />
            </>
          )}
          {place && <AtPlace place={place} joined={!!feeling || tags.length > 0} />}
          .
        </>
      )}
    </span>
  );
}

export function PostText({ text, big, className }: { text: string; big?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const lines = text.split("\n");
  const long = text.length > 480 || lines.length > 7;
  let shown = text;
  if (long && !open) {
    shown = lines.slice(0, 5).join("\n");
    if (shown.length > 250) shown = shown.slice(0, shown.lastIndexOf(" ", 250) > 180 ? shown.lastIndexOf(" ", 250) : 250);
  }
  return (
    <div className={`whitespace-pre-wrap break-words ${big ? "text-2xl leading-7" : "text-[15px] leading-5"} ${className ?? ""}`}>
      {shown}
      {long && !open && (
        <>
          {"... "}
          <button type="button" onClick={() => setOpen(true)} className="font-semibold hover:underline">
            See more
          </button>
        </>
      )}
    </div>
  );
}

function BackgroundText({ text, background }: { text: string; background: NonNullable<ReturnType<typeof backgroundOf>> }) {
  return (
    <div
      className="flex aspect-[3/2] items-center justify-center px-10 text-center text-[28px] font-bold leading-9 break-words"
      style={{ background: background.bg, color: background.color }}
    >
      {text}
    </div>
  );
}

function ProfilePicture({ post }: { post: PostBody }) {
  const photo = post.photos[0];
  return (
    <Link href={`/photo/${photo.id}`} scroll={false} className="relative flex justify-center overflow-hidden bg-wash py-8">
      <Image src={photo.url} alt="" fill sizes="680px" className="scale-110 object-cover opacity-50 blur-2xl" />
      <span className="relative aspect-square w-3/5 max-w-[360px] overflow-hidden rounded-full border-4 border-card shadow-card">
        <Image src={photo.url} alt={post.author.name} fill sizes="360px" className="object-cover" />
      </span>
    </Link>
  );
}

export function LifeEventCard({ event }: { event: LifeEvent }) {
  return (
    <div className="flex flex-col items-center px-4 pb-5 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-blue-soft text-[32px]">{lifeKind(event.kind)?.icon ?? "⭐"}</span>
      <div className="mt-3 text-[20px] leading-6 font-bold break-words">{event.title}</div>
      {event.date && <div className="mt-1 text-[15px] text-muted">{lifeDate(event.date)}</div>}
    </div>
  );
}

function Content({ post, plain }: { post: PostBody; plain?: boolean }) {
  const bg = !post.photos.length ? backgroundOf(post.background) : null;
  const big = !plain && !post.photos.length && !bg && !post.lifeEvent && !!post.text && post.text.length <= 85 && post.text.split("\n").length <= 3;
  if (post.kind === "avatar" && post.photos[0]) return <ProfilePicture post={post} />;
  const player = post.live && (post.live.status === "live" || !post.live.replay);
  return (
    <>
      {post.text && !bg && <PostText text={post.text} big={big && !post.live} className={`px-4 ${post.photos.length || post.lifeEvent || post.live ? "pb-3" : "pb-4"}`} />}
      {post.text && bg && <BackgroundText text={post.text} background={bg} />}
      {player ? <LivePlayer live={post.live!} /> : post.photos.length > 0 && <PhotoGrid photos={post.photos} link />}
      {post.lifeEvent && (
        <div className={post.photos.length ? "pt-4" : ""}>
          <LifeEventCard event={post.lifeEvent} />
        </div>
      )}
    </>
  );
}

function SharedCard({ post }: { post: PostBody }) {
  const bg = !post.photos.length ? backgroundOf(post.background) : null;
  return (
    <div className="mx-4 mb-3 overflow-hidden rounded-lg border border-line">
      {post.kind === "avatar" && post.photos[0] ? (
        <ProfilePicture post={post} />
      ) : (
        <>
          {post.live && (post.live.status === "live" || !post.live.replay) ? <LivePlayer live={post.live} /> : post.photos.length > 0 && <PhotoGrid photos={post.photos} link />}
          {post.text && bg && <BackgroundText text={post.text} background={bg} />}
        </>
      )}
      <div className="flex gap-2 px-4 pt-3 pb-3">
        <Byline post={post} />
      </div>
      {post.text && !bg && <PostText text={post.text} className="px-4 pb-3" />}
      {post.lifeEvent && <LifeEventCard event={post.lifeEvent} />}
    </div>
  );
}

function Gone() {
  return (
    <div className="mx-4 mb-3 rounded-lg border border-line px-4 py-3">
      <div className="text-[17px] font-semibold">This content isn&apos;t available right now</div>
      <p className="mt-1 text-[15px] text-muted">
        When this happens, it&apos;s usually because the owner only shared it with a small group of people, changed who can see it or it&apos;s been deleted.
      </p>
    </div>
  );
}

function RoundButton({ label, onClick, children }: { label: string; onClick?: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="grid h-9 w-9 place-items-center rounded-full text-icon hover:bg-hover">
      {children}
    </button>
  );
}

function guess(s: ReactionSummary, type: ReactionType | null): ReactionSummary {
  const total = s.total + (type && !s.mine ? 1 : !type && s.mine ? -1 : 0);
  const top = !total ? [] : type && !s.top.includes(type) && s.top.length < 3 ? [...s.top, type] : s.top;
  return { total, top, mine: type };
}

export function Counts({ post, onComment }: { post: Post; onComment?: () => void }) {
  const { total, top, mine } = post.reactions;
  const seq = useRef(0);
  const action = "flex h-9 items-center gap-1.5 rounded-md px-2 text-[15px] text-muted hover:bg-hover";
  const react = async (type: ReactionType | null) => {
    const n = ++seq.current;
    patchPost(post.id, { reactions: guess(post.reactions, type) });
    const fresh = await reactToPost(post.id, type).catch(() => null);
    if (fresh && n === seq.current) patchPost(post.id, { reactions: fresh });
  };
  return (
    <div className="flex items-center gap-1 px-2 pb-1">
      <ReactionButton mine={mine} onReact={react} className={action} label={mine ? reactionOf(mine).label : "Like"}>
        {mine === "like" ? <LikeSolid className="text-blue" /> : mine ? <Image src={reactionIcon(mine)} alt="" width={20} height={20} /> : <LikeIcon />}
        {total > 0 && (
          <span className={mine ? "font-semibold" : undefined} style={mine ? { color: reactionOf(mine).color } : undefined}>
            {compact(total)}
          </span>
        )}
      </ReactionButton>
      {onComment ? (
        <button type="button" onClick={onComment} className={action} aria-label="Comment">
          <CommentIcon />
          {post.comments > 0 && <span>{compact(post.comments)}</span>}
        </button>
      ) : (
        <Link href={postHref(post)} scroll={false} className={action} aria-label="Comment">
          <CommentIcon />
          {post.comments > 0 && <span>{compact(post.comments)}</span>}
        </Link>
      )}
      <ShareButton post={post} className={action}>
        <ShareIcon />
        {post.shares > 0 && <span>{compact(post.shares)}</span>}
      </ShareButton>
      {top.length > 0 && (
        <ReactorsButton postId={post.id} className="ml-auto flex rounded-full p-1 hover:bg-hover">
          {top.map((t, i) => (
            <Image
              key={t}
              src={reactionIcon(t)}
              alt={reactionOf(t).label}
              width={18}
              height={18}
              className={`rounded-full ring-2 ring-card ${i ? "-ml-1" : ""}`}
              style={{ zIndex: 3 - i }}
            />
          ))}
        </ReactorsButton>
      )}
    </div>
  );
}

function Preview({ post }: { post: Post }) {
  const [top, setTop] = useState(post.top);
  const [given, setGiven] = useState(post.top);
  if (post.top !== given) {
    setGiven(post.top);
    if (!top || !post.top || top.id === post.top.id) setTop(post.top);
  }
  if (!top && !post.comments) return null;
  return (
    <div className="px-4 pb-2">
      {post.comments > (top ? 1 : 0) && (
        <Link href={postHref(post)} scroll={false} className="mb-1 inline-block text-[15px] font-semibold text-muted hover:underline">
          View more comments
        </Link>
      )}
      {top && (
        <CommentThread
          key={top.id}
          comment={top}
          postAuthorId={post.author.id}
          onDeleted={() => {
            setTop(null);
            refreshPost(post.id);
          }}
        />
      )}
    </div>
  );
}

export function PostHeader({ post, onHide, inGroup }: { post: Post; onHide?: () => void; inGroup?: boolean }) {
  return (
    <header className="flex items-start gap-2 px-4 pt-3 pb-3">
      <Byline post={post} inGroup={inGroup} className="flex-1 pt-0.5" />
      <div className="-mr-2 -mt-1 flex">
        <PostMenu post={post} onHide={onHide} />
        {onHide && (
          <RoundButton label="Hide post" onClick={onHide}>
            <CloseIcon />
          </RoundButton>
        )}
      </div>
    </header>
  );
}

export function PostContent({ post }: { post: Post }) {
  return (
    <>
      <Content post={post} plain={!!post.shared || post.sharedGone} />
      {post.shared && <SharedCard post={post.shared} />}
      {post.sharedGone && <Gone />}
    </>
  );
}

function Hidden({ post }: { post: Post }) {
  return (
    <div className="mb-4 flex items-center gap-3 rounded-lg bg-card px-4 py-3 shadow-card">
      <HideIcon width={24} height={24} className="shrink-0 text-icon" />
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-semibold">Hidden</div>
        <div className="text-[13px] text-muted">Hiding posts helps Facebook personalize your Feed.</div>
      </div>
      <button
        type="button"
        onClick={() => {
          patchPost(post.id, { hidden: false });
          hidePost(post.id, false);
        }}
        className="h-9 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press"
      >
        Undo
      </button>
    </div>
  );
}

export function PostCard({ post: initial, hideable, inGroup }: { post: Post; hideable?: boolean; inGroup?: boolean }) {
  const post = useLivePost(initial);
  if (post.deleted) return null;
  if (post.hidden && hideable) return <Hidden post={post} />;
  const hide = () => {
    patchPost(post.id, { hidden: true });
    hidePost(post.id, true);
  };
  return (
    <article className="mb-4 rounded-lg bg-card shadow-card">
      <PostHeader post={post} onHide={hideable ? hide : undefined} inGroup={inGroup} />
      <PostContent post={post} />
      <Counts post={post} />
      <CommentGate post={post}>
        <Preview post={post} />
      </CommentGate>
    </article>
  );
}
