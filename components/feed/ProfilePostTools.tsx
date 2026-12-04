"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { GearIcon } from "@/components/icons";
import type { ProfileFilters } from "@/lib/feed";
import type { Post } from "@/lib/posts";
import { deletePosts, hideFromProfile, manageablePosts, profileYears } from "./actions";
import { Dialog } from "./Dialog";
import { SlidersIcon } from "./icons";
import { patchPost } from "./store";

const tool = "flex h-9 items-center gap-1.5 rounded-md px-3 text-[15px] font-semibold";
const field = "h-10 min-w-[180px] rounded-md border border-line bg-card px-2 text-[15px] outline-none focus:border-blue";
const cancel = "h-9 rounded-md px-3 text-[15px] font-semibold text-link hover:bg-hover";
const primary = "h-9 min-w-[100px] rounded-md bg-blue px-4 text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-50";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex items-center justify-between gap-4 text-[15px] font-semibold">
      {label}
      {children}
    </label>
  );
}

function Filters({ userId, own, firstName, current, onClose }: { userId: string; own: boolean; firstName: string; current: ProfileFilters; onClose: () => void }) {
  const router = useRouter();
  const [years, setYears] = useState<number[]>([]);
  const [year, setYear] = useState(current.year ? String(current.year) : "");
  const [by, setBy] = useState<string>(current.by ?? "");
  const [privacy, setPrivacy] = useState<string>(current.privacy ?? "");

  useEffect(() => {
    profileYears(userId).then(setYears, () => {});
  }, [userId]);

  const apply = (clear = false) => {
    const q = new URLSearchParams();
    if (!clear) {
      if (year) q.set("year", year);
      if (by) q.set("by", by);
      if (privacy && own) q.set("privacy", privacy);
    }
    router.push(q.size ? `?${q}` : location.pathname, { scroll: false });
    onClose();
  };

  return (
    <Dialog title="Post filters" onClose={onClose} width={548}>
      <div className="space-y-4 px-4 pt-4">
        <p className="text-[15px] text-muted">Use filters to find posts on {own ? "your" : `${firstName}'s`} profile.</p>
        <Row label="Go to:">
          <select aria-label="Year" value={year} onChange={(e) => setYear(e.target.value)} className={field}>
            <option value="">Year</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </Row>
        <Row label="Posted by:">
          <select aria-label="Posted by" value={by} onChange={(e) => setBy(e.target.value)} className={field}>
            <option value="">Anyone</option>
            <option value="you">{own ? "You" : firstName}</option>
            <option value="others">Others</option>
          </select>
        </Row>
        {own && (
          <Row label="Privacy:">
            <select aria-label="Privacy" value={privacy} onChange={(e) => setPrivacy(e.target.value)} className={field}>
              <option value="">All posts</option>
              <option value="public">Public</option>
              <option value="friends">Friends</option>
              <option value="only_me">Only me</option>
            </select>
          </Row>
        )}
      </div>
      <div className="flex justify-end gap-2 p-4">
        <button type="button" onClick={() => apply(true)} className={cancel}>
          Clear
        </button>
        <button type="button" onClick={() => apply()} className={primary}>
          Done
        </button>
      </div>
    </Dialog>
  );
}

function Thumb({ post }: { post: Post }) {
  const photo = post.photos[0] ?? post.shared?.photos[0];
  const src = photo && (photo.video ? photo.video.poster : photo.url);
  if (src)
    return (
      <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-wash">
        <Image src={src} alt="" fill sizes="64px" className="object-cover" />
      </span>
    );
  return (
    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-wash">
      <Avatar user={post.author} size={40} />
    </span>
  );
}

function Manage({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [list, setList] = useState<Post[] | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [step, setStep] = useState<"pick" | "act">("pick");
  const [action, setAction] = useState<"hide" | "delete">("hide");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    manageablePosts().then(setList, () => setList([]));
  }, []);

  const all = !!list?.length && picked.length === list.length;
  const done = async () => {
    setBusy(true);
    if (action === "hide") await hideFromProfile(picked).catch(() => false);
    else {
      await deletePosts(picked).catch(() => 0);
      picked.forEach((id) => patchPost(id, { deleted: true }));
    }
    router.refresh();
    onClose();
  };

  if (step === "act")
    return (
      <Dialog title="Manage posts" onClose={onClose} onBack={() => setStep("pick")} width={548}>
        <div className="space-y-1 px-4 pt-4">
          <div className="pb-2 text-[17px] font-semibold">What do you want to do with the selected posts?</div>
          {(
            [
              ["hide", "Hide posts", "Hidden posts won't appear on your profile. They can still show up in Feed and search for the people they're shared with."],
              ["delete", "Delete posts", "Deleted posts are removed for everyone and can't be restored."],
            ] as const
          ).map(([value, title, hint]) => (
            <label key={value} className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-hover">
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">{title}</span>
                <span className="block text-[13px] text-muted">{hint}</span>
              </span>
              <input type="radio" name="manage" checked={action === value} onChange={() => setAction(value)} className="mt-1 h-5 w-5 accent-[var(--blue)]" />
            </label>
          ))}
        </div>
        <div className="flex justify-end gap-2 p-4">
          <button type="button" onClick={onClose} className={cancel}>
            Cancel
          </button>
          <button type="button" disabled={busy} onClick={done} className={primary}>
            {busy ? "Saving..." : "Done"}
          </button>
        </div>
      </Dialog>
    );

  return (
    <Dialog title="Manage posts" onClose={onClose} width={548}>
      <div className="flex items-center justify-between px-4 pt-3">
        <span className="text-[17px] font-semibold">Your posts</span>
        <button type="button" disabled={!list?.length} onClick={() => setPicked(all ? [] : (list ?? []).map((p) => p.id))} className={cancel}>
          {all ? "Deselect all" : "Select all"}
        </button>
      </div>
      <div className="thin-scrollbar max-h-[420px] min-h-[160px] overflow-y-auto px-2 py-2">
        {list === null && <p className="p-4 text-center text-[15px] text-muted">Loading...</p>}
        {list?.length === 0 && <p className="p-4 text-center text-[15px] text-muted">No posts to manage</p>}
        {list?.map((p) => (
          <label key={p.id} className="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-hover">
            <Thumb post={p} />
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 text-[15px]">{p.text || p.shared?.text || `${p.author.name}'s post`}</span>
              <span className="block text-[13px] text-muted" suppressHydrationWarning>
                {new Date(p.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </span>
            </span>
            <input
              type="checkbox"
              aria-label="Select post"
              checked={picked.includes(p.id)}
              onChange={(e) => setPicked((list) => (e.target.checked ? [...list, p.id] : list.filter((id) => id !== p.id)))}
              className="h-5 w-5 shrink-0 accent-[var(--blue)]"
            />
          </label>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-line p-4">
        <span className="text-[15px] text-muted">{picked.length} selected</span>
        <button type="button" disabled={!picked.length} onClick={() => setStep("act")} className={primary}>
          Next
        </button>
      </div>
    </Dialog>
  );
}

export function ProfilePostTools({ userId, own, firstName, filters }: { userId: string; own: boolean; firstName: string; filters: ProfileFilters }) {
  const [open, setOpen] = useState<"filters" | "manage" | null>(null);
  const active = !!(filters.year || filters.by || filters.privacy);
  return (
    <>
      <button type="button" onClick={() => setOpen("filters")} className={`${tool} ${active ? "bg-blue-soft text-link" : "bg-btn hover:bg-press"}`}>
        <SlidersIcon width={16} height={16} />
        Filters
      </button>
      {own && (
        <button type="button" onClick={() => setOpen("manage")} className={`${tool} bg-btn hover:bg-press`}>
          <GearIcon width={16} height={16} />
          Manage posts
        </button>
      )}
      {open === "filters" && <Filters userId={userId} own={own} firstName={firstName} current={filters} onClose={() => setOpen(null)} />}
      {open === "manage" && <Manage onClose={() => setOpen(null)} />}
    </>
  );
}
