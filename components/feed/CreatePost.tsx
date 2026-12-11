"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { CaretDown, CheckInColor, CloseIcon, DotsIcon, FeelingColor, LifeUpdateColor, LiveVideoColor, PhotoColor, TagPeopleColor } from "@/components/icons";
import { PageAvatar } from "@/components/pages/PageAvatar";
import type { Audience, Post, PostGroup, PostPage } from "@/lib/posts";
import type { UserCard } from "@/lib/users";
import { createPost, editPost, tagSuggestions } from "./actions";
import { BACKGROUND_MAX, BACKGROUNDS, backgroundOf } from "./backgrounds";
import { EmojiPicker } from "./Comments";
import { Dialog } from "./Dialog";
import { FEELINGS, feelingEmoji } from "./feelings";
import { LIFE_EVENTS, type LifeEvent, type LifeKind } from "./lifeEvents";
import { PhotoAddIcon, SearchSmall, SmileIcon } from "./icons";
import { useMe } from "./me";
import { PhotoGrid } from "./PhotoGrid";
import { placeSearch } from "./placeActions";
import { AudienceIcon, LifeEventCard } from "./PostCard";
import { announcePost, patchPost } from "./store";

export type Start = "text" | "photo" | "feeling" | "tags" | "audience" | "place" | "life";
export type PostPlace = Pick<PostGroup, "id" | "name" | "privacy">;
export type PostAs = Pick<PostPage, "id" | "name" | "avatar">;
type View = "main" | "audience" | "feeling" | "tags" | "place" | "life" | "more";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
type Spot = PostPage & { address?: string };
type Draft = { key: string; file?: File; id?: string; url: string; width: number; height: number; video?: { duration: number; poster: string | null } };

const MB = 1024 * 1024;

const AUDIENCES: { value: Audience; label: string; hint: string }[] = [
  { value: "public", label: "Public", hint: "Anyone on or off Facebook" },
  { value: "friends", label: "Friends", hint: "Your friends on Facebook" },
  { value: "only_me", label: "Only me", hint: "" },
];

const label = (a: string) => AUDIENCES.find((x) => x.value === a)?.label ?? "Friends";

const measure = (file: File) =>
  new Promise<Draft>((resolve) => {
    const url = URL.createObjectURL(file);
    if (file.type.startsWith("video/")) {
      const v = document.createElement("video");
      const done = () => resolve({ key: url, file, url, width: v.videoWidth || 16, height: v.videoHeight || 9, video: { duration: Math.round((v.duration || 0) * 1000), poster: null } });
      v.preload = "metadata";
      v.onloadedmetadata = done;
      v.onerror = done;
      v.src = url;
      return;
    }
    const img = new Image();
    img.onload = () => resolve({ key: url, file, url, width: img.naturalWidth || 1, height: img.naturalHeight || 1 });
    img.onerror = () => resolve({ key: url, file, url, width: 1, height: 1 });
    img.src = url;
  });

function Radio({ on }: { on: boolean }) {
  return <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${on ? "border-blue" : "border-muted"}`}>{on && <span className="h-3 w-3 rounded-full bg-blue" />}</span>;
}

export function CreatePost({
  start = "text",
  target,
  group,
  page: asPage,
  post,
  onClose,
}: {
  start?: Start;
  target?: UserCard | null;
  group?: PostPlace | null;
  page?: PostAs | null;
  post?: Post;
  onClose: () => void;
}) {
  const me = useMe();
  const place = group ?? post?.group ?? null;
  const page = asPage ?? post?.page ?? null;
  const [view, setView] = useState<View>(start === "text" || start === "photo" ? "main" : start);
  const [text, setText] = useState(post?.text ?? "");
  const [audience, setAudience] = useState<Audience>(post?.audience ?? (page ? "public" : target ? "friends" : ((me.defaultAudience as Audience) ?? "friends")));
  const [pending, setPending] = useState<Audience>(audience);
  const [setDefault, setSetDefault] = useState(false);
  const [background, setBackground] = useState<string | null>(post?.background ?? null);
  const [palette, setPalette] = useState(!!post?.background);
  const [feeling, setFeeling] = useState<string | null>(post?.feeling ?? null);
  const [tags, setTags] = useState<UserCard[]>(post?.tags ?? []);
  const [checkIn, setCheckIn] = useState<Spot | null>(post?.place ?? null);
  const [where, setWhere] = useState("");
  const [spots, setSpots] = useState<Spot[] | null>(null);
  const [photos, setPhotos] = useState<Draft[]>(post?.photos.map((p) => ({ key: p.id, id: p.id, url: p.url, width: p.width, height: p.height, video: p.video })) ?? []);
  const [photoBox, setPhotoBox] = useState(start === "photo" || !!post?.photos.length);
  const [emoji, setEmoji] = useState(false);
  const [friends, setFriends] = useState<UserCard[] | null>(null);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [lifeEvent, setLifeEvent] = useState<LifeEvent | null>(post?.lifeEvent ?? null);
  const [lifePick, setLifePick] = useState<LifeKind | null>(null);
  const [lifeText, setLifeText] = useState("");
  const [lifeDay, setLifeDay] = useState("");
  const [error, setError] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);

  const bg = !photos.length && text.length <= BACKGROUND_MAX ? backgroundOf(background) : null;
  const big = !photos.length && !photoBox && text.length < 85;
  const ready = (!!text.trim() || photos.length > 0 || !!feeling || tags.length > 0 || !!checkIn || !!lifeEvent) && !busy;

  useEffect(() => {
    if (view !== "place") return;
    let live = true;
    const timer = setTimeout(
      () =>
        placeSearch(where).then(
          (list) => live && setSpots(list),
          () => live && setSpots([]),
        ),
      150,
    );
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [view, where]);

  useEffect(() => {
    if (view === "tags" && !friends) tagSuggestions(place?.id).then(setFriends, () => setFriends([]));
  }, [view, friends, place?.id]);

  useEffect(() => {
    const el = area.current;
    if (!el || bg) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [text, bg, big, view]);

  const addFiles = async (list: FileList | null) => {
    const files = [...(list ?? [])].filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"));
    const fits = files.filter((f) => f.size <= (f.type.startsWith("video/") ? 100 : 10) * MB);
    if (fits.length < files.length) setError("Videos can be up to 100 MB and photos up to 10 MB.");
    const picked = fits.slice(0, 10 - photos.length);
    const drafts = await Promise.all(picked.map(measure));
    setPhotos((p) => [...p, ...drafts]);
    setPhotoBox(true);
  };

  const submit = async (chosen = audience) => {
    if (!ready) return;
    setBusy(true);
    setError("");
    const form = new FormData();
    form.set("text", text);
    form.set("audience", chosen);
    if (bg) form.set("background", bg.key);
    if (feeling) form.set("feeling", feeling);
    if (target) form.set("targetId", target.id);
    if (group) form.set("groupId", group.id);
    if (asPage) form.set("pageId", asPage.id);
    if (setDefault) form.set("setDefault", "1");
    tags.forEach((t) => form.append("tags", t.id));
    if (checkIn) form.set("placeId", checkIn.id);
    if (lifeEvent) form.set("lifeEvent", JSON.stringify(lifeEvent));
    photos.forEach((p) => (p.file ? form.append("photos", p.file) : form.append("keep", p.id!)));
    const saved = await (post ? editPost(post.id, form) : createPost(form)).catch(() => null);
    setBusy(false);
    if (!saved) return setError("Something went wrong. Please try again.");
    if (post) patchPost(saved.id, saved);
    else announcePost(saved);
    onClose();
  };

  const insert = (e: string) => {
    const at = area.current?.selectionStart ?? text.length;
    setText(text.slice(0, at) + e + text.slice(at));
    setEmoji(false);
    requestAnimationFrame(() => area.current?.focus());
  };

  if (view === "audience")
    return (
      <Dialog title="Post audience" onClose={onClose} full onBack={() => setView("main")}>
        <div className="thin-scrollbar overflow-y-auto px-4 py-3">
          <div className="text-[17px] font-semibold">Who can see your post?</div>
          <p className="mt-1 text-[15px] text-muted">Your post will show up in Feed, on your profile and in search results.</p>
          <p className="mt-3 text-[15px] text-muted">
            Your default audience is set to {label(me.defaultAudience)}, but you can change the audience of this specific post.
          </p>
          <div className="mt-3">
            {AUDIENCES.map((a) => (
              <button key={a.value} type="button" onClick={() => setPending(a.value)} className={`flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-hover ${pending === a.value ? "bg-hover" : ""}`}>
                <span className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-full bg-btn text-text">
                  <AudienceIcon audience={a.value} size={24} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-semibold">{a.label}</span>
                  {a.hint && <span className="block text-[15px] text-muted">{a.hint}</span>}
                </span>
                <Radio on={pending === a.value} />
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-line p-4">
          <label className="flex flex-1 cursor-pointer items-center gap-2 text-[15px]">
            <input type="checkbox" checked={setDefault} onChange={(e) => setSetDefault(e.target.checked)} className="h-5 w-5 accent-[var(--blue)]" />
            Set as default audience.
          </label>
          <button type="button" onClick={() => setView("main")} className="h-9 rounded-md px-3 text-[15px] font-semibold text-link hover:bg-hover">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              setAudience(pending);
              if (post && start === "audience") submit(pending);
              else setView("main");
            }}
            className="h-9 rounded-md bg-blue px-6 text-[15px] font-semibold text-white hover:bg-blue-hover"
          >
            {busy ? "Saving..." : "Done"}
          </button>
        </div>
      </Dialog>
    );

  if (view === "feeling") {
    const list = FEELINGS.filter(([f]) => f.includes(search.trim().toLowerCase()));
    return (
      <Dialog title="How are you feeling?" onClose={onClose} full onBack={() => setView("main")}>
        <div className="flex border-b border-line px-4">
          <span className="border-b-[3px] border-blue px-4 py-3 text-[15px] font-semibold text-blue">Feelings</span>
        </div>
        <div className="px-4 pt-3">
          {feeling && (
            <div className="mb-2 flex items-center gap-2 rounded-lg bg-blue-soft px-3 py-2 text-[15px]">
              <span className="flex-1">
                {feelingEmoji(feeling)} feeling <b>{feeling}</b>
              </span>
              <button type="button" aria-label="Remove feeling" onClick={() => setFeeling(null)} className="grid h-7 w-7 place-items-center rounded-full hover:bg-hover">
                <CloseIcon width={14} height={14} />
              </button>
            </div>
          )}
          <label className="flex h-9 items-center gap-2 rounded-full bg-input px-3 text-muted">
            <SearchSmall width={16} height={16} />
            <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" className="flex-1 bg-transparent text-[15px] text-text outline-none placeholder:text-muted" />
          </label>
        </div>
        <div className="thin-scrollbar grid min-h-0 flex-1 grid-cols-2 content-start gap-1 overflow-y-auto p-3 md:max-h-[360px] md:flex-none">
          {list.map(([f, e]) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFeeling(f);
                setSearch("");
                setView("main");
              }}
              className={`flex items-center gap-3 rounded-lg p-2 text-left text-[15px] hover:bg-hover ${feeling === f ? "bg-hover" : ""}`}
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-btn text-xl">{e}</span>
              {f}
            </button>
          ))}
        </div>
      </Dialog>
    );
  }

  if (view === "tags") {
    const q = search.trim().toLowerCase();
    const list = (friends ?? []).filter((f) => !tags.some((t) => t.id === f.id) && f.name.toLowerCase().includes(q));
    return (
      <Dialog title="Tag people" onClose={onClose} full onBack={() => setView("main")}>
        <div className="flex items-center gap-2 px-4 pt-3">
          <label className="flex h-9 flex-1 items-center gap-2 rounded-full bg-input px-3 text-muted">
            <SearchSmall width={16} height={16} />
            <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search for friends" className="flex-1 bg-transparent text-[15px] text-text outline-none placeholder:text-muted" />
          </label>
          <button type="button" onClick={() => setView("main")} className="h-9 rounded-md px-3 text-[15px] font-semibold text-link hover:bg-hover">
            Done
          </button>
        </div>
        {tags.length > 0 && (
          <div className="px-4 pt-3">
            <div className="text-[13px] font-semibold tracking-wide text-muted uppercase">Tagged</div>
            <div className="mt-2 flex flex-wrap gap-2 rounded-lg border border-line p-2">
              {tags.map((t) => (
                <span key={t.id} className="flex items-center gap-1 rounded-md bg-blue-soft py-1 pr-1 pl-2 text-[15px] font-semibold text-link">
                  {t.name}
                  <button type="button" aria-label={`Remove ${t.name}`} onClick={() => setTags(tags.filter((x) => x.id !== t.id))} className="grid h-6 w-6 place-items-center rounded-full hover:bg-hover">
                    <CloseIcon width={12} height={12} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="px-4 pt-3 text-[13px] font-semibold tracking-wide text-muted uppercase">Suggestions</div>
        <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-2 py-2 md:max-h-[360px] md:flex-none">
          {!friends && <div className="p-4 text-center text-[15px] text-muted">Loading...</div>}
          {friends && !list.length && <div className="p-4 text-center text-[15px] text-muted">No people found</div>}
          {list.map((f) => (
            <button key={f.id} type="button" onClick={() => setTags([...tags, f])} className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-[15px] font-semibold hover:bg-hover">
              <Avatar user={f} size={36} />
              {f.name}
            </button>
          ))}
        </div>
      </Dialog>
    );
  }

  if (view === "life" && lifePick)
    return (
      <Dialog title={lifePick.label} onClose={onClose} full onBack={() => setLifePick(null)}>
        <div className="flex flex-col items-center px-4 pt-6 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-blue-soft text-[32px]">{lifePick.icon}</span>
        </div>
        <div className="space-y-3 p-4">
          <input
            autoFocus
            value={lifeText}
            onChange={(e) => setLifeText(e.target.value)}
            maxLength={100}
            placeholder={lifePick.ask}
            aria-label={lifePick.ask}
            className="h-12 w-full rounded-md border border-line bg-transparent px-3 text-[17px] outline-none placeholder:text-muted focus:border-blue"
          />
          <label className="block text-[13px] font-semibold text-muted">
            Date
            <input type="date" value={lifeDay} onChange={(e) => setLifeDay(e.target.value)} className="mt-1 block h-10 w-full rounded-md border border-line bg-transparent px-3 text-[15px] font-normal text-text outline-none focus:border-blue" />
          </label>
          <button
            type="button"
            disabled={!lifeText.trim()}
            onClick={() => {
              setLifeEvent({ kind: lifePick.key, title: lifePick.title(lifeText.trim()), date: lifeDay || null });
              setLifePick(null);
              setView("main");
            }}
            className={`h-9 w-full rounded-md text-[15px] font-semibold ${lifeText.trim() ? "bg-blue text-white hover:bg-blue-hover" : "bg-btn text-disabled"}`}
          >
            Done
          </button>
        </div>
      </Dialog>
    );

  if (view === "more") {
    const item = "flex w-full items-center gap-3 rounded-lg p-2 text-left text-[15px] font-semibold hover:bg-hover";
    return (
      <Dialog title="Add to your post" onClose={onClose} full onBack={() => setView("main")}>
        <div className="grid grid-cols-1 gap-1 p-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setPhotoBox(true);
              setView("main");
            }}
            className={item}
          >
            <PhotoColor width={24} height={24} />
            Photo/video
          </button>
          {!page && (
            <button type="button" onClick={() => setView("tags")} className={item}>
              <TagPeopleColor width={24} height={24} />
              Tag people
            </button>
          )}
          <button type="button" onClick={() => setView("feeling")} className={item}>
            <FeelingColor width={24} height={24} />
            Feeling/activity
          </button>
          <button type="button" onClick={() => setView("place")} className={item}>
            <CheckInColor width={24} height={24} />
            Check in
          </button>
          {!page && !place && (
            <button type="button" onClick={() => setView("life")} className={item}>
              <LifeUpdateColor width={24} height={24} />
              Life update
            </button>
          )}
          {!post && !page && !place && !target && (
            <Link href="/live/producer" onClick={onClose} className={item}>
              <LiveVideoColor width={24} height={24} />
              Live video
            </Link>
          )}
        </div>
      </Dialog>
    );
  }

  if (view === "life")
    return (
      <Dialog title="Life update" onClose={onClose} full onBack={() => setView("main")}>
        <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-2 pb-2 md:max-h-[480px] md:flex-none">
          {[...new Set(LIFE_EVENTS.map((k) => k.group))].map((g) => (
            <div key={g}>
              <div className="px-2 pt-3 pb-1 text-[13px] font-semibold tracking-wide text-muted uppercase">{g}</div>
              {LIFE_EVENTS.filter((k) => k.group === g).map((k) => (
                <button
                  key={k.key}
                  type="button"
                  onClick={() => {
                    setLifePick(k);
                    setLifeText("");
                    setLifeDay(today());
                  }}
                  className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-[15px] font-semibold hover:bg-hover"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-btn text-[18px]">{k.icon}</span>
                  {k.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      </Dialog>
    );

  if (view === "place")
    return (
      <Dialog title="Search for location" onClose={onClose} full onBack={() => setView("main")}>
        <div className="px-4 pt-3">
          <label className="flex h-9 items-center gap-2 rounded-full bg-input px-3 text-muted">
            <SearchSmall width={16} height={16} />
            <input autoFocus value={where} onChange={(e) => setWhere(e.target.value)} placeholder="Where are you?" className="flex-1 bg-transparent text-[15px] text-text outline-none placeholder:text-muted" />
          </label>
        </div>
        {checkIn && (
          <div className="mx-4 mt-3 flex items-center gap-3 rounded-lg bg-blue-wash p-2">
            <PageAvatar page={checkIn} size={36} />
            <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{checkIn.name}</span>
            <button type="button" aria-label="Remove location" onClick={() => setCheckIn(null)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-hover">
              <CloseIcon width={14} height={14} />
            </button>
          </div>
        )}
        <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-2 py-2 md:max-h-[360px] md:flex-none">
          {!spots && <div className="p-4 text-center text-[15px] text-muted">Loading...</div>}
          {spots && !spots.length && <div className="p-4 text-center text-[15px] text-muted">No places found</div>}
          {spots?.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setCheckIn({ id: s.id, slug: s.slug, name: s.name, avatar: s.avatar });
                setView("main");
              }}
              className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-hover"
            >
              <PageAvatar page={s} size={36} />
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-semibold">{s.name}</span>
                <span className="block truncate text-[13px] text-muted">{s.address}</span>
              </span>
            </button>
          ))}
        </div>
      </Dialog>
    );

  const placeholder = page
    ? "What's on your mind?"
    : place
    ? place.privacy === "public"
      ? "Create a public post..."
      : "Write something..."
    : target
      ? `Write something to ${target.firstName}...`
      : `What's on your mind, ${me.firstName}?`;
  const tool = "grid h-9 w-9 place-items-center rounded-full hover:bg-hover";

  return (
    <Dialog title={post ? "Edit post" : "Create post"} onClose={onClose} full>
      <div className="flex items-center gap-2 px-4 pt-4">
        {page ? <PageAvatar page={page} size={40} /> : <Avatar user={me} size={40} />}
        <div className="min-w-0">
          <div className="text-[15px] leading-5">
            <span className="font-semibold">{page?.name ?? me.name}</span>
            {(target || place) && (
              <>
                <span className="mx-1 text-[11px] text-muted">▶</span>
                <span className="font-semibold">{(target ?? place)!.name}</span>
              </>
            )}
            {(feeling || tags.length > 0 || checkIn) && (
              <>
                {" is "}
                {feeling && (
                  <button type="button" onClick={() => setView("feeling")} className="hover:underline">
                    {feelingEmoji(feeling)} feeling {feeling}
                  </button>
                )}
                {tags.length > 0 && (
                  <>
                    {feeling ? " with " : "with "}
                    <button type="button" onClick={() => setView("tags")} className="font-semibold hover:underline">
                      {tags.length === 1 ? tags[0].name : tags.length === 2 ? `${tags[0].name} and ${tags[1].name}` : `${tags[0].name} and ${tags.length - 1} others`}
                    </button>
                  </>
                )}
                {checkIn && (
                  <>
                    {feeling || tags.length ? " at " : "at "}
                    <button type="button" onClick={() => setView("place")} className="font-semibold hover:underline">
                      {checkIn.name}
                    </button>
                  </>
                )}
                .
              </>
            )}
          </div>
          {page ? (
            <span className="mt-1 flex h-6 w-fit items-center gap-1 rounded-md bg-btn px-2 text-[13px] font-semibold">
              <AudienceIcon audience="public" />
              Public
            </span>
          ) : !place && (
            <button
              type="button"
              onClick={() => {
                setPending(audience);
                setView("audience");
              }}
              className="mt-1 flex h-6 items-center gap-1 rounded-md bg-btn px-2 text-[13px] font-semibold hover:bg-press"
            >
              <AudienceIcon audience={audience} />
              {label(audience)}
              <CaretDown width={14} height={14} />
            </button>
          )}
        </div>
      </div>

      <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pt-3">
        {bg ? (
          <div className="relative flex aspect-[3/2] items-center justify-center rounded-lg px-8" style={{ background: bg.bg }}>
            <textarea
              ref={area}
              autoFocus
              value={text}
              maxLength={BACKGROUND_MAX}
              placeholder={placeholder}
              aria-label={placeholder}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              className="w-full resize-none bg-transparent text-center text-[28px] leading-9 font-bold outline-none placeholder:text-current placeholder:opacity-70"
              style={{ color: bg.color }}
            />
          </div>
        ) : (
          <textarea
            ref={area}
            autoFocus
            value={text}
            placeholder={placeholder}
            aria-label={placeholder}
            onChange={(e) => setText(e.target.value)}
            rows={big ? 3 : 2}
            className={`block w-full resize-none bg-transparent outline-none placeholder:text-muted ${big ? "min-h-[110px] text-2xl leading-7" : "text-[15px] leading-5"}`}
          />
        )}

        <div className="relative mt-2 flex items-center justify-between">
          {!photos.length && !photoBox ? (
            <button type="button" aria-label="Choose a background" onClick={() => setPalette(!palette)} className="grid h-[38px] w-[38px] place-items-center rounded-lg text-[17px] font-bold text-white" style={{ background: "linear-gradient(45deg, #f5533d, #f7b928, #45bd62, #1877f2, #a100ff)" }}>
              Aa
            </button>
          ) : (
            <span />
          )}
          <button type="button" aria-label="Emoji" onClick={() => setEmoji(!emoji)} className={`${tool} text-muted`}>
            <SmileIcon width={24} height={24} />
          </button>
          {emoji && <EmojiPicker onPick={insert} className="right-0 bottom-full mb-1" />}
        </div>
        {palette && !photos.length && !photoBox && (
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" aria-label="No background" onClick={() => setBackground(null)} className={`h-8 w-8 rounded-lg border border-line bg-card ${!background ? "ring-2 ring-blue ring-offset-2 ring-offset-card" : ""}`} />
            {BACKGROUNDS.map((b) => (
              <button key={b.key} type="button" aria-label={`${b.key} background`} onClick={() => setBackground(b.key)} className={`h-8 w-8 rounded-lg ${background === b.key ? "ring-2 ring-blue ring-offset-2 ring-offset-card" : ""}`} style={{ background: b.bg }} />
            ))}
          </div>
        )}
        {background && text.length > BACKGROUND_MAX && !photos.length && <p className="mt-1 text-[13px] text-muted">Backgrounds work with {BACKGROUND_MAX} characters or less.</p>}

        {photoBox && (
          <div className="relative mt-3 rounded-lg border border-line p-2">
            <button
              type="button"
              aria-label="Remove photos"
              onClick={() => {
                setPhotos([]);
                setPhotoBox(false);
              }}
              className="absolute top-4 right-4 z-10 grid h-8 w-8 place-items-center rounded-full border border-line bg-card text-icon hover:bg-hover"
            >
              <CloseIcon width={16} height={16} />
            </button>
            {photos.length ? (
              <div className="relative overflow-hidden rounded-lg">
                <PhotoGrid photos={photos.map((p) => ({ id: p.key, url: p.url, width: p.width, height: p.height, video: p.video }))} />
                <button type="button" onClick={() => file.current?.click()} className="absolute top-2 left-2 flex h-9 items-center gap-2 rounded-md bg-card px-3 text-[15px] font-semibold shadow-card hover:bg-wash">
                  <PhotoAddIcon width={16} height={16} />
                  Add photos/videos
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => file.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  addFiles(e.dataTransfer.files);
                }}
                className="flex h-[220px] w-full flex-col items-center justify-center rounded-lg bg-input hover:bg-press"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-btn text-text">
                  <PhotoAddIcon />
                </span>
                <span className="mt-2 text-[17px] font-semibold">Add photos/videos</span>
                <span className="text-[13px] text-muted">or drag and drop</span>
              </button>
            )}
          </div>
        )}
        {lifeEvent && (
          <div className="relative mt-3 rounded-lg border border-line pt-4">
            <LifeEventCard event={lifeEvent} />
            <button type="button" aria-label="Remove life update" onClick={() => setLifeEvent(null)} className="absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-btn hover:bg-press">
              <CloseIcon width={14} height={14} />
            </button>
          </div>
        )}
        <input ref={file} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => addFiles(e.target.files).then(() => (e.target.value = ""))} />
      </div>

      <div className="mx-4 mt-3 flex h-[58px] shrink-0 items-center justify-between rounded-lg border border-line px-4">
        <span className="text-[15px] font-semibold">Add to your post</span>
        <div className="flex items-center">
          <button type="button" title="Photo/video" onClick={() => (photoBox ? file.current?.click() : setPhotoBox(true))} className={tool}>
            <PhotoColor width={24} height={24} />
          </button>
          {!page && (
            <button type="button" title="Tag people" onClick={() => setView("tags")} className={tool}>
              <TagPeopleColor width={24} height={24} />
            </button>
          )}
          <button type="button" title="Feeling/activity" onClick={() => setView("feeling")} className={tool}>
            <FeelingColor width={24} height={24} />
          </button>
          <button type="button" title="Check in" onClick={() => setView("place")} className={tool}>
            <CheckInColor width={24} height={24} />
          </button>
          {!page && !place && (
            <button type="button" title="Life update" onClick={() => setView("life")} className={tool}>
              <LifeUpdateColor width={24} height={24} />
            </button>
          )}
          <button type="button" title="More" onClick={() => setView("more")} className={`${tool} text-icon`}>
            <DotsIcon />
          </button>
        </div>
      </div>
      {error && <p className="mx-4 mt-2 text-[13px] text-red">{error}</p>}
      <div className="p-4">
        <button type="button" disabled={!ready} onClick={() => submit()} className={`h-9 w-full rounded-md text-[15px] font-semibold ${ready ? "bg-blue text-white hover:bg-blue-hover" : "bg-btn text-disabled"}`}>
          {busy ? (post ? "Saving..." : "Posting...") : post ? "Save" : "Post"}
        </button>
      </div>
    </Dialog>
  );
}
