"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { backgroundOf } from "@/components/feed/backgrounds";
import { Confirm } from "@/components/feed/Dialog";
import { ReportDialog } from "@/components/feed/ReportDialog";
import { ChevronLeft, ChevronRight, DotsIcon, GlobeIcon, PlusIcon } from "@/components/icons";
import { usePageVisible } from "@/components/messenger/useConversation";
import { useDismiss } from "@/components/shell/useDismiss";
import type { Story, StoryAuthor } from "@/lib/stories";
import { fbAgo } from "@/lib/time";
import { deleteStory, muteStories, reportStory, viewStory } from "./actions";
import { EyeIcon, PauseIcon, PlayIcon, SoundOffIcon, SoundOnIcon } from "./icons";
import { ReplyBar } from "./ReplyBar";
import { StoryFrame } from "./StoryFrame";
import { StorySettings } from "./StorySettings";

type Me = { id: string; name: string; avatar: string | null };
type Pos = { a: number; s: number };

const viewed = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;

function markSeen(id: string) {
  if (viewed.has(id)) return;
  viewed.add(id);
  version++;
  listeners.forEach((fn) => fn());
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

const isSeen = (s: Story) => s.seen || viewed.has(s.id);
const firstUnseen = (a: StoryAuthor) => Math.max(0, a.stories.findIndex((s) => !isSeen(s)));
const duration = (s: Story) => (s.photo ? 5000 : 6000);

function locate(authors: StoryAuthor[], userId: string, storyId: string): Pos | null {
  const a = authors.findIndex((x) => x.user.id === userId);
  if (a < 0) return null;
  const s = authors[a].stories.findIndex((x) => x.id === storyId);
  return { a, s: s < 0 ? firstUnseen(authors[a]) : s };
}

export function StoryContent({ story }: { story: Story }) {
  if (story.photo)
    return (
      <>
        <Image src={story.photo.url} alt="" fill sizes="520px" className="scale-110 object-cover opacity-60 blur-2xl" />
        <Image src={story.photo.url} alt="" fill sizes="520px" className="object-contain" priority />
      </>
    );
  const bg = backgroundOf(story.background) ?? backgroundOf("ocean")!;
  return (
    <div className="absolute inset-0 flex items-center justify-center p-8 text-center text-[28px] font-bold leading-9 break-words" style={{ background: bg.bg, color: bg.color }}>
      {story.text}
    </div>
  );
}

function AuthorRow({ author, own, active, onOpen }: { author: StoryAuthor; own?: boolean; active: boolean; onOpen: () => void }) {
  const fresh = author.stories.filter((s) => !isSeen(s)).length;
  return (
    <button type="button" onClick={onOpen} className={`flex w-full items-center gap-3 rounded-lg p-2 text-left ${active ? "bg-input" : "hover:bg-hover"}`}>
      <Avatar user={author.user} size={56} className={`m-1 ring-[3px] ring-offset-2 ring-offset-card ${fresh ? "ring-blue" : "ring-line"}`} />
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-semibold">{author.user.name}</span>
        <span className="block text-[13px]" suppressHydrationWarning>
          {fresh > 0 && !own && <span className="text-link">{fresh} new · </span>}
          <span className="text-muted">{fbAgo(author.latest)}</span>
        </span>
      </span>
    </button>
  );
}

export function StoryViewer({ me, initial, userId, storyId, actions }: { me: Me; initial: StoryAuthor[]; userId: string; storyId: string; actions: ReactNode }) {
  const router = useRouter();
  const [authors, setAuthors] = useState(initial);
  const [pos, setPos] = useState<Pos | null>(() => locate(initial, userId, storyId));
  const [round, setRound] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [menu, setMenu] = useState(false);
  const [dialog, setDialog] = useState<"delete" | "mute" | "report" | "settings" | null>(null);
  const [replying, setReplying] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeMenu = useCallback(() => setMenu(false), []);
  useDismiss(menuRef, menu, closeMenu);
  const bar = useRef<HTMLSpanElement>(null);
  const anim = useRef<Animation | null>(null);
  const visible = usePageVisible();
  useSyncExternalStore(subscribe, () => version, () => 0);

  const author = pos ? authors[pos.a] : null;
  const story = author && pos ? author.stories[pos.s] : null;
  const own = author?.user.id === me.id;
  const storyKey = story?.id ?? null;
  const ms = story ? duration(story) : 0;
  const hold = paused || menu || !!dialog || replying || !visible;

  const close = useCallback(() => router.push("/"), [router]);

  const move = (dir: 1 | -1) => {
    if (!pos) return;
    const list = authors[pos.a].stories;
    if (dir === 1 && pos.s < list.length - 1) return setPos({ a: pos.a, s: pos.s + 1 });
    if (dir === -1 && pos.s > 0) return setPos({ a: pos.a, s: pos.s - 1 });
    const a = pos.a + dir;
    if (a >= authors.length) return close();
    if (a < 0) return setRound((r) => r + 1);
    setPos({ a, s: dir === 1 ? firstUnseen(authors[a]) : authors[a].stories.length - 1 });
  };
  const moveRef = useRef(move);
  useEffect(() => {
    moveRef.current = move;
  });

  useEffect(() => {
    const el = bar.current;
    if (!el || !ms) return;
    const a = el.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ms, easing: "linear", fill: "forwards" });
    a.onfinish = () => moveRef.current(1);
    anim.current = a;
    return () => a.cancel();
  }, [storyKey, ms, round]);

  useEffect(() => {
    const a = anim.current;
    if (!a) return;
    if (hold) a.pause();
    else if (a.playState === "paused") a.play();
  }, [hold, storyKey, round]);

  useEffect(() => {
    if (!author || !story) return;
    window.history.replaceState(null, "", `/stories/${author.user.id}/${story.id}`);
    if (!isSeen(story)) {
      markSeen(story.id);
      viewStory(story.id).catch(() => {});
    }
  }, [author, story]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea") || document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (e.key === "ArrowRight") moveRef.current(1);
      else if (e.key === "ArrowLeft") moveRef.current(-1);
      else if (e.key === "Escape") close();
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    const pause = () => setPaused(true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("fb:compose", pause);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("fb:compose", pause);
    };
  }, [close]);

  const dropAuthor = (a: number) => {
    const rest = authors.filter((_, i) => i !== a);
    if (!rest.length) return close();
    setAuthors(rest);
    setPos({ a: Math.min(a, rest.length - 1), s: 0 });
  };

  const remove = async () => {
    if (!story || !pos || !(await deleteStory(story.id).catch(() => false))) return;
    const left = authors[pos.a].stories.filter((s) => s.id !== story.id);
    if (!left.length) return dropAuthor(pos.a);
    setAuthors(authors.map((a, i) => (i === pos.a ? { ...a, stories: left } : a)));
    setPos({ a: pos.a, s: Math.min(pos.s, left.length - 1) });
  };

  const mute = async () => {
    if (author && pos && (await muteStories(author.user.id, true).catch(() => false))) dropAuthor(pos.a);
  };

  const mine = authors.find((a) => a.user.id === me.id);
  const panel = (
    <div className="px-2 pb-4">
      <div className="px-2">
        <h1 className="text-[24px] font-bold">Stories</h1>
        <div className="mt-1 text-[15px] text-link">
          <Link href="/stories/archive" className="hover:underline">
            Archive
          </Link>
          {" · "}
          <button type="button" onClick={() => setDialog("settings")} className="hover:underline">
            Settings
          </button>
        </div>
      </div>
      <h2 className="mt-5 px-2 pb-1 text-[17px] font-semibold">Your story</h2>
      {mine ? (
        <AuthorRow author={mine} own active={author === mine} onOpen={() => setPos({ a: authors.indexOf(mine), s: 0 })} />
      ) : (
        <Link href="/stories/create" className="flex items-center gap-3 rounded-lg p-2 hover:bg-hover">
          <span className="m-1 grid h-14 w-14 shrink-0 place-items-center rounded-full bg-btn text-blue">
            <PlusIcon width={24} height={24} />
          </span>
          <span>
            <span className="block text-[15px] font-semibold">Create a story</span>
            <span className="block text-[13px] text-muted">Share a photo, video or write something</span>
          </span>
        </Link>
      )}
      <h2 className="mt-4 px-2 pb-1 text-[17px] font-semibold">All stories</h2>
      {authors.map((a, i) =>
        a === mine ? null : <AuthorRow key={a.user.id} author={a} active={author === a} onOpen={() => setPos({ a: i, s: firstUnseen(a) })} />,
      )}
    </div>
  );

  const arrow = "hidden h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e4e6eb] text-[#050505] hover:bg-[#d8dadf] md:grid";
  const tool = "grid h-8 w-8 place-items-center rounded-full text-white hover:bg-white/20";
  const menuItem = "block w-full rounded-md px-2 py-2 text-left text-[15px] font-semibold hover:bg-hover";
  const pick = (d: "delete" | "mute" | "report") => () => {
    setMenu(false);
    setDialog(d);
  };

  return (
    <StoryFrame panel={panel} actions={actions} dark>
      {author && story && pos ? (
        <div className="flex h-full items-center justify-center gap-6 px-2 pt-14 pb-[76px] md:px-4">
          <button type="button" aria-label="Previous card" onClick={() => move(-1)} className={`${arrow} ${pos.a === 0 && pos.s === 0 ? "invisible" : ""}`}>
            <ChevronLeft />
          </button>
          <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#242526] md:aspect-[9/16] md:h-[min(calc(100vh-150px),900px)] md:w-auto">
            <StoryContent story={story} />
            <button type="button" aria-label="Previous card" onClick={() => move(-1)} className="absolute inset-y-0 left-0 w-1/3 md:hidden" />
            <button type="button" aria-label="Next card" onClick={() => move(1)} className="absolute inset-y-0 right-0 w-2/3 md:hidden" />
            <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/50 to-transparent px-3 pt-3 pb-12">
              <div className="flex gap-1">
                {author.stories.map((s, i) => (
                  <span key={s.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
                    {i < pos.s && <span className="block h-full bg-white" />}
                    {i === pos.s && <span key={`${s.id}-${round}`} ref={bar} className="block h-full origin-left bg-white" style={{ transform: "scaleX(0)" }} />}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 text-white">
                <Link href={`/${author.user.username}`} className="shrink-0">
                  <Avatar user={author.user} size={40} />
                </Link>
                <Link href={`/${author.user.username}`} className="truncate text-[15px] font-semibold hover:underline">
                  {author.user.name}
                </Link>
                <span className="shrink-0 text-[13px] opacity-80" suppressHydrationWarning>
                  {fbAgo(story.createdAt)}
                </span>
                <GlobeIcon width={12} height={12} className="shrink-0 opacity-80" />
                <div ref={menuRef} className="relative ml-auto flex shrink-0">
                  <button type="button" className={tool} aria-label={muted ? "Unmute" : "Mute"} onClick={() => setMuted(!muted)}>
                    {muted ? <SoundOffIcon width={18} height={18} /> : <SoundOnIcon width={18} height={18} />}
                  </button>
                  <button type="button" className={tool} aria-label={paused ? "Play" : "Pause"} onClick={() => setPaused(!paused)}>
                    {paused ? <PlayIcon width={18} height={18} /> : <PauseIcon width={18} height={18} />}
                  </button>
                  <button type="button" className={tool} aria-label="Story options" aria-expanded={menu} onClick={() => setMenu(!menu)}>
                    <DotsIcon width={18} height={18} />
                  </button>
                  {menu && (
                    <div role="menu" className="animate-pop absolute top-9 right-0 z-10 w-[260px] rounded-lg bg-card p-2 text-text shadow-menu">
                      {own ? (
                        <>
                          {story.photo && (
                            <a href={story.photo.url} download onClick={closeMenu} className={menuItem}>
                              Save photo
                            </a>
                          )}
                          <button type="button" onClick={pick("delete")} className={menuItem}>
                            Delete story
                          </button>
                        </>
                      ) : (
                        <>
                          <button type="button" onClick={pick("mute")} className={menuItem}>
                            Mute {author.user.firstName}
                          </button>
                          <button type="button" onClick={pick("report")} className={menuItem}>
                            Find support or report story
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
            {own && (
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-gradient-to-t from-black/50 to-transparent px-4 pt-10 pb-4 text-[15px] font-semibold text-white">
                <EyeIcon width={18} height={18} />
                {story.views ? `${story.views} ${story.views === 1 ? "viewer" : "viewers"}` : "No viewers yet"}
              </div>
            )}
          </div>
          <button type="button" aria-label="Next card" onClick={() => move(1)} className={arrow}>
            <ChevronRight />
          </button>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
          <div className="text-[20px] font-bold">This content isn&apos;t available right now</div>
          <p className="mt-2 max-w-[420px] text-[15px] text-white/70">The story may have expired or been deleted.</p>
        </div>
      )}
      {author && story && !own && <ReplyBar key={story.id} storyId={story.id} name={author.user.firstName} onHold={setReplying} />}
      {dialog === "delete" && (
        <Confirm
          title="Delete story?"
          body="Are you sure you want to delete this story? This can't be undone."
          action="Delete"
          onConfirm={remove}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "mute" && author && (
        <Confirm
          title={`Mute ${author.user.name}?`}
          body={`You'll stop seeing ${author.user.firstName}'s stories. You'll still be friends, and ${author.user.firstName} won't be told.`}
          action="Mute"
          onConfirm={mute}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "settings" && <StorySettings onClose={() => setDialog(null)} />}
      {dialog === "report" && author && story && (
        <ReportDialog what="story" who={author.user.firstName} thanks onSubmit={(reason) => void reportStory(story.id, reason).catch(() => false)} onClose={() => setDialog(null)} />
      )}
    </StoryFrame>
  );
}
