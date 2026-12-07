"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { PageAvatar } from "@/components/pages/PageAvatar";
import { DotsIcon } from "@/components/icons";
import { useDismiss } from "@/components/shell/useDismiss";
import type { Post } from "@/lib/posts";
import { savePost } from "./actions";
import { backgroundOf } from "./backgrounds";
import { BookmarkOutline, ShareIcon } from "./icons";
import { postHref } from "./PostCard";
import { ShareButton } from "./Share";

function Thumb({ post }: { post: Post }) {
  const photo = post.photos[0] ?? post.shared?.photos[0];
  const bg = backgroundOf(post.background ?? post.shared?.background);
  const src = photo && (photo.video ? photo.video.poster : photo.url);
  if (src) return <Image src={src} alt="" fill sizes="144px" className="object-cover" />;
  if (bg)
    return (
      <span className="grid h-full w-full place-items-center p-3 text-center text-[13px] font-bold" style={{ background: bg.bg, color: bg.color }}>
        {post.text ?? post.shared?.text}
      </span>
    );
  return (
    <span className="grid h-full w-full place-items-center">
      <Avatar user={post.shared?.author ?? post.author} size={72} />
    </span>
  );
}

function Item({ post, onUnsave }: { post: Post; onUnsave: () => void }) {
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setMenu(false), []);
  useDismiss(ref, menu, close);
  const owner = post.page?.name ?? post.author.name;
  const title = post.text || post.shared?.text || `${owner}'s post`;
  const button = "h-9 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press";
  return (
    <div className="flex gap-4 rounded-lg bg-card p-4 shadow-card">
      <Link href={postHref(post)} scroll={false} className="relative h-[144px] w-[144px] shrink-0 overflow-hidden rounded-lg bg-wash">
        <Thumb post={post} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <Link href={postHref(post)} scroll={false} className="line-clamp-2 text-[17px] leading-[22px] font-semibold break-words hover:underline">
          {title}
        </Link>
        <div className="mt-1 text-[13px] text-muted">Post</div>
        <div className="mt-2 flex items-center gap-1.5 text-[13px] text-muted">
          {post.page ? <PageAvatar page={post.page} size={20} /> : <Avatar user={post.author} size={20} />}
          <span className="truncate">
            Saved from{" "}
            <Link href={postHref(post)} scroll={false} className="font-semibold text-text hover:underline">
              {owner}&apos;s post
            </Link>
          </span>
        </div>
        <div className="mt-auto flex items-center gap-2 pt-3">
          <button type="button" className={button}>
            Add to collection
          </button>
          <ShareButton post={post} className={`${button} grid w-12 place-items-center px-0`}>
            <ShareIcon />
          </ShareButton>
          <div ref={ref} className="relative">
            <button type="button" aria-label="More options" onClick={() => setMenu(!menu)} className={`${button} grid w-12 place-items-center px-0`}>
              <DotsIcon />
            </button>
            {menu && (
              <div className="absolute top-full right-0 z-30 mt-1 w-56 rounded-lg bg-card p-2 shadow-menu">
                <button
                  type="button"
                  onClick={() => {
                    setMenu(false);
                    onUnsave();
                  }}
                  className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-[15px] font-semibold hover:bg-hover"
                >
                  <BookmarkOutline />
                  Unsave
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SavedList({ items }: { items: { post: Post; savedAt: number }[] }) {
  const [list, setList] = useState(items);
  if (!list.length)
    return (
      <div className="rounded-lg bg-card px-4 py-10 text-center shadow-card">
        <div className="text-[20px] font-bold text-muted">No saved items</div>
        <p className="mt-1 text-[15px] text-muted">Posts you save will show up here.</p>
      </div>
    );
  return (
    <div className="space-y-3">
      {list.map(({ post }) => (
        <Item
          key={post.id}
          post={post}
          onUnsave={() => {
            setList((l) => l.filter((x) => x.post.id !== post.id));
            savePost(post.id, false);
          }}
        />
      ))}
    </div>
  );
}
