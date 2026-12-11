"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, use, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { CaretDown, CloseIcon, DotsIcon } from "@/components/icons";
import { useLive } from "@/components/live/LiveProvider";
import type { Comment, CommentSort } from "@/lib/comments";
import { fbAgo, fbFull } from "@/lib/time";
import { addComment, deleteComment, editComment, loadComments, loadReplies, reactToComment } from "./actions";
import { Confirm } from "./Dialog";
import type { Gif } from "./gif";
import { GifImage, GifPicker } from "./Gifs";
import { AvatarStickerIcon, CameraOutline, DislikeIcon, DislikeSolid, GifIcon, LikeIcon, LikeSolid, SendIcon, SmileIcon, StickerIcon } from "./icons";
import { useMe } from "./me";
import { reactionIcon, reactionOf, type CommentReaction, type ReactionSummary, type ReactionType } from "./reactions";
import { ReactionButton } from "./ReactionPicker";
import { Sticker, StickerPicker } from "./Stickers";
import { refreshPost } from "./store";

export const EMOJI = "😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😜 🤪 😎 🤩 🥳 😏 😢 😭 😤 😡 🤯 😱 🤔 🙄 😴 🥹 👍 👏 🙌 🙏 💪 ❤️ 🔥 🎉".split(" ");

const Commenting = createContext(true);

export function CommentGate({ post, children }: { post: { group: { member: boolean } | null }; children: ReactNode }) {
  return <Commenting value={!post.group || post.group.member}>{children}</Commenting>;
}

export function EmojiPicker({ onPick, className }: { onPick: (emoji: string) => void; className?: string }) {
  return (
    <div className={`absolute z-30 grid w-[296px] grid-cols-8 gap-0.5 rounded-lg bg-card p-2 shadow-menu ${className ?? ""}`}>
      {EMOJI.map((e) => (
        <button key={e} type="button" onClick={() => onPick(e)} className="grid h-8 w-8 place-items-center rounded-md text-xl hover:bg-hover">
          {e}
        </button>
      ))}
    </div>
  );
}

function guess(s: ReactionSummary<CommentReaction>, type: CommentReaction | null): ReactionSummary<CommentReaction> {
  const counted = (t: CommentReaction | null) => !!t && t !== "dislike";
  const total = s.total + (counted(type) && !counted(s.mine) ? 1 : !counted(type) && counted(s.mine) ? -1 : 0);
  const add = counted(type) && !s.top.includes(type as ReactionType) && s.top.length < 3;
  return { total, top: !total ? [] : add ? [...s.top, type as ReactionType] : s.top, mine: type };
}

function grow(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

const tool = "grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-hover";

type PostEvent = { type: string; postId: string };

export function CommentBox({
  postId,
  parentId,
  placeholder = "Write a comment...",
  autoFocus,
  size = 32,
  onAdded,
}: {
  postId: string;
  parentId?: string;
  placeholder?: string;
  autoFocus?: boolean;
  size?: number;
  onAdded: (c: Comment) => void;
}) {
  const me = useMe();
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [focused, setFocused] = useState(!!autoFocus);
  const [emoji, setEmoji] = useState(false);
  const [stickers, setStickers] = useState(false);
  const [gifs, setGifs] = useState(false);
  const [below, setBelow] = useState(false);
  const [busy, setBusy] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const ready = (!!text.trim() || !!photo) && !busy;
  const open = focused || !!text || !!photo || emoji || gifs || stickers;
  const place = () => {
    const top = bar.current?.getBoundingClientRect().top ?? 0;
    const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    setBelow(top - header < 440);
  };

  const submit = async (sticker?: string, gif?: Gif) => {
    if (!sticker && !gif && !ready) return;
    setBusy(true);
    const form = new FormData();
    form.set("postId", postId);
    if (parentId) form.set("parentId", parentId);
    if (sticker) form.set("sticker", sticker);
    else {
      form.set("text", text);
      if (gif) form.set("gif", JSON.stringify(gif));
      else if (photo) form.set("photo", photo.file);
    }
    const c = await addComment(form).catch(() => null);
    setBusy(false);
    if (!c) return;
    if (sticker) {
      refreshPost(postId);
      return onAdded(c);
    }
    setText("");
    if (!gif) setPhoto(null);
    requestAnimationFrame(() => grow(area.current));
    refreshPost(postId);
    onAdded(c);
  };

  const insert = (e: string) => {
    const el = area.current;
    const at = el?.selectionStart ?? text.length;
    setText(text.slice(0, at) + e + text.slice(at));
    setEmoji(false);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(at + e.length, at + e.length);
      grow(el);
    });
  };

  return (
    <div className="flex gap-2">
      <Avatar user={me} size={size} className="mt-0.5" />
      <div className="@container min-w-0 flex-1">
        <div className={`rounded-[18px] bg-input ${open ? "" : "flex items-center"}`}>
          <textarea
            ref={area}
            rows={1}
            value={text}
            autoFocus={autoFocus}
            placeholder={placeholder}
            aria-label={placeholder}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(e) => {
              setText(e.target.value);
              grow(e.target);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            className="block max-h-40 min-w-0 flex-1 resize-none bg-transparent px-3 py-2 text-[15px] leading-5 outline-none placeholder:text-muted"
            style={{ width: open ? "100%" : undefined }}
          />
          <div ref={bar} className={`relative flex items-center ${open ? "justify-between px-1.5 pb-1" : "pr-1.5"}`}>
            <div className="flex items-center">
              <button type="button" className={`${tool} ${open ? "" : "@max-[420px]:hidden"}`} title="Comment with an avatar sticker">
                <AvatarStickerIcon width={16} height={16} />
              </button>
              <button
                type="button"
                className={tool}
                title="Insert an emoji"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  place();
                  setEmoji(!emoji);
                }}
              >
                <SmileIcon width={16} height={16} />
              </button>
              <button type="button" className={tool} title="Attach a photo" onMouseDown={(e) => e.preventDefault()} onClick={() => file.current?.click()}>
                <CameraOutline width={16} height={16} />
              </button>
              <button
                type="button"
                className={`${tool} ${open ? "" : "@max-[420px]:hidden"}`}
                title="Comment with a GIF"
                aria-expanded={gifs}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  place();
                  setEmoji(false);
                  setStickers(false);
                  setGifs(!gifs);
                }}
              >
                <GifIcon width={16} height={16} />
              </button>
              <button
                type="button"
                className={`${tool} ${open ? "" : "@max-[420px]:hidden"}`}
                title="Comment with a sticker"
                aria-expanded={stickers}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  place();
                  setEmoji(false);
                  setGifs(false);
                  setStickers(!stickers);
                }}
              >
                <StickerIcon width={16} height={16} />
              </button>
              {emoji && <EmojiPicker onPick={insert} className={below ? "top-full left-0 mt-1" : "bottom-full left-0 mb-1"} />}
              {stickers && (
                <StickerPicker
                  className={below ? "top-full right-0 mt-1" : "right-0 bottom-full mb-1"}
                  onPick={(id) => {
                    setStickers(false);
                    submit(id);
                  }}
                />
              )}
              {gifs && (
                <GifPicker
                  className={below ? "top-full right-0 mt-1" : "right-0 bottom-full mb-1"}
                  onPick={(gif) => {
                    setGifs(false);
                    submit(undefined, gif);
                  }}
                />
              )}
            </div>
            {open && (
              <button
                type="button"
                aria-label="Comment"
                disabled={!ready}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => submit()}
                className={`grid h-8 w-8 place-items-center rounded-full ${ready ? "text-blue hover:bg-hover" : "text-disabled"}`}
              >
                <SendIcon width={16} height={16} />
              </button>
            )}
          </div>
        </div>
        <input
          ref={file}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setPhoto({ file: f, url: URL.createObjectURL(f) });
            e.target.value = "";
            area.current?.focus();
          }}
        />
        {photo && (
          <div className="relative mt-2 inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt="" className="h-20 rounded-lg object-cover" />
            <button type="button" aria-label="Remove photo" onClick={() => setPhoto(null)} className="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-btn text-icon shadow-card">
              <CloseIcon width={12} height={12} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Bubble({
  c,
  size,
  postAuthorId,
  onReply,
  onChange,
  onDeleted,
}: {
  c: Comment;
  size: number;
  postAuthorId: string;
  onReply: () => void;
  onChange: (c: Comment) => void;
  onDeleted: () => void;
}) {
  const me = useMe();
  const canComment = use(Commenting);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(c.text ?? "");
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const seq = useRef(0);
  const mine = c.reactions.mine;
  const own = c.author.id === me.id;
  const canDelete = own || postAuthorId === me.id;

  const react = async (type: CommentReaction | null) => {
    const n = ++seq.current;
    onChange({ ...c, reactions: guess(c.reactions, type) });
    const fresh = await reactToComment(c.id, type).catch(() => null);
    if (fresh && n === seq.current) onChange({ ...c, reactions: fresh });
  };

  const save = async () => {
    const updated = draft.trim() ? await editComment(c.id, draft).catch(() => null) : null;
    if (updated) onChange({ ...updated, reactions: c.reactions, replies: c.replies });
    setEditing(false);
  };

  const remove = async () => {
    if (await deleteComment(c.id).catch(() => false)) onDeleted();
  };

  const icon = mine === "like" ? <LikeSolid width={16} height={16} className="text-blue" /> : mine && mine !== "dislike" ? <Image src={reactionIcon(mine)} alt="" width={16} height={16} /> : <LikeIcon width={16} height={16} />;

  return (
    <div className="group flex gap-2">
      <Link href={`/${c.author.username}`} className="mt-0.5 shrink-0">
        <Avatar user={c.author} size={size} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-1">
          <div className="min-w-0 flex-1">
            <div className="text-[13px] leading-4">
              <Link href={`/${c.author.username}`} className="font-semibold hover:underline">
                {c.author.name}
              </Link>
              <span className="text-muted">
                {" · "}
                <span title={fbFull(c.createdAt)} suppressHydrationWarning>
                  {fbAgo(c.createdAt)}
                </span>
                {c.editedAt && " · Edited"}
              </span>
            </div>
            {editing ? (
              <div className="mt-1">
                <textarea
                  autoFocus
                  value={draft}
                  aria-label="Edit comment"
                  onChange={(e) => {
                    setDraft(e.target.value);
                    grow(e.target);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setEditing(false);
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      save();
                    }
                  }}
                  className="block w-full resize-none rounded-[18px] bg-input px-3 py-2 text-[15px] leading-5 outline-none"
                />
                <div className="mt-1 text-[12px] text-muted">
                  Press Esc to{" "}
                  <button type="button" onClick={() => setEditing(false)} className="text-link hover:underline">
                    cancel
                  </button>
                  .
                </div>
              </div>
            ) : (
              c.text && <div className="mt-0.5 whitespace-pre-wrap break-words text-[15px] leading-5">{c.text}</div>
            )}
          </div>
          {canDelete && !editing && (
            <div className="relative shrink-0">
              <button
                type="button"
                aria-label="Edit or delete this"
                onClick={() => setMenu(!menu)}
                className={`grid h-8 w-8 place-items-center rounded-full text-icon hover:bg-hover ${menu ? "" : "opacity-0 group-hover:opacity-100 focus:opacity-100"}`}
              >
                <DotsIcon width={16} height={16} />
              </button>
              {menu && (
                <div className="absolute right-0 z-30 w-[200px] rounded-lg bg-card p-2 shadow-menu" onMouseLeave={() => setMenu(false)}>
                  {own && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenu(false);
                        setDraft(c.text ?? "");
                        setEditing(true);
                      }}
                      className="block w-full rounded-md px-2 py-2 text-left text-[15px] font-semibold hover:bg-hover"
                    >
                      Edit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(false);
                      setConfirm(true);
                    }}
                    className="block w-full rounded-md px-2 py-2 text-left text-[15px] font-semibold hover:bg-hover"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        {c.sticker && (
          <div className="mt-1">
            <Sticker id={c.sticker} size={96} />
          </div>
        )}
        {c.gif && <GifImage gif={c.gif} className="mt-1 rounded-2xl" />}
        {c.photo && (
          <Image src={c.photo.url} alt="" width={c.photo.width} height={c.photo.height} className="mt-1 h-auto max-h-[200px] w-auto max-w-[240px] rounded-2xl object-cover" />
        )}
        <div className="-ml-1.5 mt-0.5 flex items-center text-[13px] text-muted">
          <ReactionButton mine={mine} onReact={react} label={mine && mine !== "dislike" ? reactionOf(mine).label : "Like"} className="flex h-7 items-center gap-1 rounded-full px-1.5 hover:bg-hover">
            {icon}
            {c.reactions.total > 0 && <span>{c.reactions.total}</span>}
          </ReactionButton>
          <button
            type="button"
            aria-label="Dislike"
            aria-pressed={mine === "dislike"}
            onClick={() => react(mine === "dislike" ? null : "dislike")}
            className="grid h-7 w-7 place-items-center rounded-full hover:bg-hover"
          >
            {mine === "dislike" ? <DislikeSolid width={16} height={16} className="text-text" /> : <DislikeIcon width={16} height={16} />}
          </button>
          {canComment && (
            <button type="button" onClick={onReply} className="h-7 rounded-full px-2 font-semibold hover:bg-hover">
              Reply
            </button>
          )}
        </div>
      </div>
      {confirm && (
        <Confirm title="Delete comment?" body="Are you sure you want to delete this comment?" action="Delete" cancel="No" onConfirm={remove} onClose={() => setConfirm(false)} />
      )}
    </div>
  );
}

export function CommentThread({ comment, postAuthorId, onDeleted }: { comment: Comment; postAuthorId: string; onDeleted: () => void }) {
  const [c, setC] = useState(comment);
  const [given, setGiven] = useState(comment);
  if (comment !== given) {
    setGiven(comment);
    setC(comment);
  }
  const [replies, setReplies] = useState<Comment[] | null>(null);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const hidden = replies ? 0 : c.replies;

  useLive<PostEvent>("post", (e) => {
    if (e.postId === c.postId && replies) loadReplies(c.id).then(setReplies, () => {});
  });

  const open = async () => {
    if (replies || loading) return;
    setLoading(true);
    setReplies(await loadReplies(c.id).catch(() => []));
    setLoading(false);
  };

  const reply = (name: string) => {
    setReplyTo(name);
    open();
  };

  const update = (n: Comment) => setReplies((list) => list?.map((r) => (r.id === n.id ? n : r)) ?? null);

  return (
    <div className="py-1">
      <Bubble c={c} size={32} postAuthorId={postAuthorId} onReply={() => reply(c.author.name)} onChange={setC} onDeleted={onDeleted} />
      {(hidden > 0 || !!replies?.length || replyTo !== null) && (
        <div className="mt-1 ml-10 space-y-1">
          {replies?.map((r) => (
            <Bubble
              key={r.id}
              c={r}
              size={24}
              postAuthorId={postAuthorId}
              onReply={() => reply(r.author.name)}
              onChange={update}
              onDeleted={() => {
                setReplies((list) => list?.filter((x) => x.id !== r.id) ?? null);
                refreshPost(c.postId);
              }}
            />
          ))}
          {hidden > 0 && (
            <button type="button" onClick={open} className="flex items-center gap-2 py-1 text-[15px] font-semibold text-muted hover:underline">
              <span className="-mt-2.5 h-3 w-4 rounded-bl-lg border-b-2 border-l-2 border-divider" />
              {loading ? "Loading..." : hidden === 1 ? "View 1 reply" : `View all ${hidden} replies`}
            </button>
          )}
          {replyTo !== null && (
            <CommentBox
              key={replyTo}
              postId={c.postId}
              parentId={c.id}
              size={24}
              autoFocus
              placeholder={`Reply to ${replyTo}...`}
              onAdded={(n) => setReplies((list) => (list?.some((x) => x.id === n.id) ? list : [...(list ?? []), n]))}
            />
          )}
        </div>
      )}
    </div>
  );
}

function merge(prev: Comment[], fresh: { comments: Comment[]; more: boolean }, partial: boolean, newest: boolean) {
  const byId = new Map(fresh.comments.map((c) => [c.id, c]));
  const last = Math.max(0, ...prev.map((c) => c.createdAt));
  const kept = prev.filter((c) => fresh.more || byId.has(c.id)).map((c) => byId.get(c.id) ?? c);
  const added = fresh.comments.filter((c) => !prev.some((p) => p.id === c.id) && (!partial || c.createdAt > last));
  return newest ? [...added, ...kept] : [...kept, ...added];
}

const SORTS: { value: CommentSort; label: string; hint: string }[] = [
  { value: "relevant", label: "Most relevant", hint: "Show friends' comments and the most engaging comments first." },
  { value: "newest", label: "Newest", hint: "Show all comments with the newest comments first." },
];

export function Discussion({
  postId,
  postAuthorId,
  initial,
  more: firstMore,
  pinned,
  children,
}: {
  postId: string;
  postAuthorId: string;
  initial: Comment[];
  more: boolean;
  pinned?: boolean;
  children: ReactNode;
}) {
  const canComment = use(Commenting);
  const [list, setList] = useState(initial);
  const [more, setMore] = useState(firstMore);
  const [sort, setSort] = useState<CommentSort>("relevant");
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const seq = useRef(0);

  useLive<PostEvent>("post", async (e) => {
    if (e.postId !== postId) return;
    const n = ++seq.current;
    const res = await fetch(`/api/posts/${postId}?sort=${sort}&comments=${list.length + 10}`).catch(() => null);
    const fresh = res?.ok ? await res.json().catch(() => null) : null;
    if (fresh && n === seq.current) setList((prev) => merge(prev, fresh, more, sort === "newest"));
  });

  const load = async (next: CommentSort, reset: boolean) => {
    setBusy(true);
    const res = await loadComments(postId, next, reset ? 0 : list.length).catch(() => null);
    setBusy(false);
    if (!res) return;
    setList((prev) => (reset ? res.comments : [...prev, ...res.comments.filter((c) => !prev.some((p) => p.id === c.id))]));
    setMore(res.more);
  };

  const added = (c: Comment) => {
    setList((prev) => (prev.some((x) => x.id === c.id) ? prev : sort === "newest" ? [c, ...prev] : [...prev, c]));
    if (pinned && sort !== "newest") requestAnimationFrame(() => scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" }));
  };

  const current = SORTS.find((s) => s.value === sort)!;
  const comments = (
    <div className="mx-4 border-t border-line pt-2 pb-2">
      {list.length > 0 && (
        <div className="relative mb-1 flex justify-end">
          <button type="button" onClick={() => setMenu(!menu)} className="flex h-8 items-center gap-1 rounded-md px-2 text-[15px] font-semibold text-muted hover:bg-hover">
            {current.label}
            <CaretDown width={16} height={16} />
          </button>
          {menu && (
            <div className="absolute top-full right-0 z-30 w-[300px] rounded-lg bg-card p-2 shadow-menu" onMouseLeave={() => setMenu(false)}>
              {SORTS.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => {
                    setMenu(false);
                    if (s.value === sort) return;
                    setSort(s.value);
                    load(s.value, true);
                  }}
                  className={`block w-full rounded-md px-2 py-2 text-left hover:bg-hover ${s.value === sort ? "bg-hover" : ""}`}
                >
                  <div className="text-[15px] font-semibold">{s.label}</div>
                  <div className="text-[13px] text-muted">{s.hint}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {list.map((c) => (
        <CommentThread
          key={c.id}
          comment={c}
          postAuthorId={postAuthorId}
          onDeleted={() => {
            setList((prev) => prev.filter((x) => x.id !== c.id));
            refreshPost(postId);
          }}
        />
      ))}
      {more && (
        <button type="button" disabled={busy} onClick={() => load(sort, false)} className="py-1 text-[15px] font-semibold text-muted hover:underline">
          {busy ? "Loading..." : "View more comments"}
        </button>
      )}
    </div>
  );
  const box = canComment && <CommentBox postId={postId} onAdded={added} />;

  if (pinned)
    return (
      <>
        <div ref={scroller} className="thin-scrollbar min-h-0 flex-1 overflow-y-auto">
          {children}
          {comments}
        </div>
        {box && <div className="shrink-0 px-4 py-3 shadow-[0_-1px_0_var(--line)]">{box}</div>}
      </>
    );
  return (
    <>
      {children}
      {comments}
      {box && <div className="px-4 pb-3">{box}</div>}
    </>
  );
}
