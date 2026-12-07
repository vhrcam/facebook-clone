"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { DotsIcon, GlobeIcon, PencilIcon } from "@/components/icons";
import { useDismiss } from "@/components/shell/useDismiss";
import type { Post } from "@/lib/posts";
import { deletePost, savePost } from "./actions";
import { CreatePost, type Start } from "./CreatePost";
import { Confirm } from "./Dialog";
import { BookmarkOutline, HideIcon, TrashIcon } from "./icons";
import { useMe } from "./me";
import { patchPost } from "./store";

export function Item({ icon, title, hint, onClick }: { icon: ReactNode; title: string; hint?: string; onClick: () => void }) {
  return (
    <button type="button" role="menuitem" onClick={onClick} className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-hover">
      <span className="grid w-6 shrink-0 place-items-center text-text">{icon}</span>
      <span className="min-w-0">
        <span className="block text-[15px] leading-5 font-semibold">{title}</span>
        {hint && <span className="block text-[12px] leading-4 text-muted">{hint}</span>}
      </span>
    </button>
  );
}

export function PostMenu({ post, onHide }: { post: Post; onHide?: () => void }) {
  const me = useMe();
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<Start | null>(null);
  const [confirm, setConfirm] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const own = post.author.id === me.id;
  const canDelete = own || post.target?.id === me.id || !!post.group?.admin;

  const run = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  const toggleSave = async () => {
    patchPost(post.id, { saved: !post.saved });
    const ok = await savePost(post.id, !post.saved).catch(() => false);
    if (!ok) patchPost(post.id, { saved: post.saved });
  };

  const remove = async () => {
    if (await deletePost(post.id).catch(() => false)) patchPost(post.id, { deleted: true });
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Actions for this post"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`grid h-9 w-9 place-items-center rounded-full text-icon hover:bg-hover ${open ? "bg-hover" : ""}`}
      >
        <DotsIcon />
      </button>
      {open && (
        <div role="menu" className="absolute top-full right-0 z-30 mt-1 w-[344px] animate-pop rounded-lg bg-card p-2 shadow-menu">
          <Item
            icon={<BookmarkOutline />}
            title={post.saved ? "Unsave post" : "Save post"}
            hint={post.saved ? "Remove this from your saved items." : "Add this to your saved items."}
            onClick={run(toggleSave)}
          />
          <div className="mx-2 my-1 border-t border-line" />
          {own && (
            <>
              <Item icon={<PencilIcon />} title="Edit post" onClick={run(() => setEdit("text"))} />
              {!post.group && !post.page && <Item icon={<GlobeIcon />} title="Edit audience" onClick={run(() => setEdit("audience"))} />}
            </>
          )}
          {!own && onHide && <Item icon={<HideIcon />} title="Hide post" hint="See fewer posts like this." onClick={run(onHide)} />}
          {canDelete && (
            <>
              <div className="mx-2 my-1 border-t border-line" />
              <Item icon={<TrashIcon />} title="Delete post" onClick={run(() => setConfirm(true))} />
            </>
          )}
        </div>
      )}
      {edit && <CreatePost post={post} start={edit} target={post.target} onClose={() => setEdit(null)} />}
      {confirm && <Confirm title="Delete post?" body="Are you sure you want to delete this post?" action="Delete" onConfirm={remove} onClose={() => setConfirm(false)} />}
    </div>
  );
}
