"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { PageAvatar } from "@/components/pages/PageAvatar";
import { CloseIcon, DotsIcon } from "@/components/icons";
import { useDismiss } from "@/components/shell/useDismiss";
import type { Post } from "@/lib/posts";
import { savePost } from "./actions";
import { backgroundOf } from "./backgrounds";
import { toggleInCollection } from "./collectionActions";
import { AddToCollection, type CollectionRef } from "./Collections";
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

type Saved = { post: Post; savedAt: number; in: string[] };

function Item({
  item,
  collections,
  collectionId,
  onUnsave,
  onCollections,
}: {
  item: Saved;
  collections: CollectionRef[];
  collectionId?: string;
  onUnsave: () => void;
  onCollections: (ids: string[], created?: CollectionRef) => void;
}) {
  const { post } = item;
  const [menu, setMenu] = useState(false);
  const [picking, setPicking] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setMenu(false), []);
  useDismiss(ref, menu, close);
  const owner = post.page?.name ?? post.author.name;
  const title = post.text || post.shared?.text || `${owner}'s post`;
  const button = "h-9 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press";
  return (
    <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-3 rounded-lg bg-card p-4 shadow-card sm:flex sm:gap-4">
      <Link href={postHref(post)} scroll={false} className="relative row-span-3 h-[88px] w-[88px] shrink-0 overflow-hidden rounded-lg bg-wash sm:h-[144px] sm:w-[144px]">
        <Thumb post={post} />
      </Link>
      <div className="contents sm:flex sm:min-w-0 sm:flex-1 sm:flex-col">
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
        <div className="col-span-2 mt-auto flex items-center gap-2 pt-3">
          <button type="button" onClick={() => setPicking(true)} className={button}>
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
                {collectionId && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(false);
                      onCollections(item.in.filter((id) => id !== collectionId));
                      toggleInCollection(collectionId, post.id, false).catch(() => onCollections(item.in));
                    }}
                    className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-[15px] font-semibold hover:bg-hover"
                  >
                    <CloseIcon width={20} height={20} />
                    Remove from collection
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      {picking && <AddToCollection postId={post.id} collections={collections} initial={item.in} onChange={onCollections} onClose={() => setPicking(false)} />}
    </div>
  );
}

export function SavedSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex animate-pulse gap-4 rounded-lg bg-card p-4 shadow-card">
          <div className="h-[144px] w-[144px] rounded-lg bg-btn" />
          <div className="flex-1 space-y-3 pt-2">
            <div className="h-3 w-2/3 rounded-full bg-btn" />
            <div className="h-3 w-1/3 rounded-full bg-btn" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SavedList({ items, collections: initial, collectionId }: { items: Saved[]; collections: CollectionRef[]; collectionId?: string }) {
  const [list, setList] = useState(items);
  const [collections, setCollections] = useState(initial);
  if (!list.length)
    return (
      <div className="rounded-lg bg-card px-4 py-10 text-center shadow-card">
        <div className="text-[20px] font-bold text-muted">{collectionId ? "This collection is empty" : "No saved items"}</div>
        <p className="mt-1 text-[15px] text-muted">{collectionId ? "Add saved items to this collection from Saved items." : "Posts you save will show up here."}</p>
      </div>
    );
  return (
    <div className="space-y-3">
      {list.map((item) => (
        <Item
          key={item.post.id}
          item={item}
          collections={collections}
          collectionId={collectionId}
          onUnsave={() => {
            setList((l) => l.filter((x) => x.post.id !== item.post.id));
            savePost(item.post.id, false);
          }}
          onCollections={(ids, created) => {
            if (created) setCollections((c) => [created, ...c]);
            setList((l) => (collectionId && !ids.includes(collectionId) ? l.filter((x) => x.post.id !== item.post.id) : l.map((x) => (x.post.id === item.post.id ? { ...x, in: ids } : x))));
          }}
        />
      ))}
    </div>
  );
}
