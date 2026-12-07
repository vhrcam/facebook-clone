"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "@/components/icons";
import { FLogo } from "@/components/Logo";
import { Unavailable } from "@/components/shell/Unavailable";
import type { Comment } from "@/lib/comments";
import type { Post } from "@/lib/posts";
import { CommentGate, Discussion } from "./Comments";
import { useMe } from "./me";
import { Counts, PostContent, PostHeader } from "./PostCard";
import { useLivePost } from "./store";

const round = "grid h-9 w-9 place-items-center rounded-full bg-btn text-icon hover:bg-press";

export function ModalGate({ id, children }: { id: string; children: ReactNode }) {
  return usePathname().endsWith(`/posts/${id}`) ? children : null;
}

export function PostModal({ title, children }: { title: string; children: ReactNode }) {
  const router = useRouter();
  const close = useCallback(() => router.back(), [router]);

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector('[role="dialog"][aria-modal="true"]:not([data-post])') && close();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [close]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay md:p-4" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="fixed top-2 left-4 hidden items-center gap-2 md:flex">
        <button type="button" aria-label="Close" onClick={close} className={`${round} h-10 w-10`}>
          <CloseIcon />
        </button>
        <Link href="/" aria-label="Facebook">
          <FLogo size={40} />
        </Link>
      </div>
      <div
        data-post
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex h-dvh w-full flex-col bg-card md:h-auto md:max-h-[calc(100vh-32px)] md:max-w-[700px] md:rounded-lg md:shadow-menu"
      >
        <div className="relative flex h-[60px] shrink-0 items-center justify-center border-b border-line px-16">
          <h2 className="truncate text-xl font-bold">{title}</h2>
          <button type="button" aria-label="Close" onClick={close} className={`${round} absolute right-4`}>
            <CloseIcon />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PostModalLoading() {
  return (
    <PostModal title="">
      <div className="grid h-60 place-items-center">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-btn border-t-blue" />
      </div>
    </PostModal>
  );
}

export function PostDetail({ post: initial, comments, more, modal }: { post: Post; comments: Comment[]; more: boolean; modal?: boolean }) {
  const post = useLivePost(initial);
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const me = useMe();
  const own = post.author.id === me.id || post.target?.id === me.id;
  useEffect(() => {
    if (!post.deleted) return;
    if (modal) router.back();
    else if (own) router.replace("/");
  }, [post.deleted, modal, own, router]);
  if (post.deleted && !modal && !own) return <Unavailable />;
  const focusBox = () => root.current?.querySelector<HTMLTextAreaElement>('textarea[aria-label="Write a comment..."]')?.focus();
  const body = (
    <CommentGate post={post}>
      <Discussion postId={post.id} postAuthorId={post.author.id} initial={comments} more={more} pinned={modal}>
        <PostHeader post={post} />
        <PostContent post={post} />
        <Counts post={post} onComment={focusBox} />
      </Discussion>
    </CommentGate>
  );
  if (modal)
    return (
      <PostModal title={`${post.page?.name ?? post.author.name}'s Post`}>
        <div ref={root} className="contents">
          {body}
        </div>
      </PostModal>
    );
  return (
    <div ref={root} className="rounded-lg bg-card shadow-card">
      {body}
    </div>
  );
}
