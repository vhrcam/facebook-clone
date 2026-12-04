"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { createGroup } from "@/app/(app)/groups/actions";
import { Avatar } from "@/components/Avatar";
import { ChevronRight, CloseIcon, GlobeIcon, LockIcon } from "@/components/icons";
import { GroupsIcon } from "./icons";

type Person = { id: string; name: string; username: string; avatar: string | null };

const field = "w-full rounded-md border border-divider bg-card px-3 text-[17px] outline-none focus:border-blue";

export function CreateGroup({ me, friends }: { me: Person; friends: Person[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [privacy, setPrivacy] = useState("");
  const [q, setQ] = useState("");
  const [invited, setInvited] = useState<Person[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const matches = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return friends.filter((f) => f.name.toLowerCase().includes(term) && !invited.some((i) => i.id === f.id)).slice(0, 6);
  }, [q, friends, invited]);

  const ready = name.trim() && privacy;

  return (
    <div className="flex min-h-[calc(100vh-56px)] flex-col lg:flex-row">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!ready) return;
          const form = new FormData();
          form.set("name", name);
          form.set("privacy", privacy);
          invited.forEach((p) => form.append("invite", p.id));
          start(async () => {
            const result = await createGroup(form);
            if ("error" in result) setError(result.error ?? null);
            else router.push(`/groups/${result.slug}`);
          });
        }}
        className="flex w-full shrink-0 flex-col bg-card shadow-[1px_0_2px_var(--shadow)] lg:sticky lg:top-14 lg:h-[calc(100vh-56px)] lg:w-[360px]"
      >
        <div className="thin-scrollbar flex-1 overflow-y-auto p-4">
          <p className="flex items-center gap-1 text-[13px] text-muted">
            <Link href="/groups/feed" className="hover:underline">
              Groups
            </Link>
            <ChevronRight width={12} height={12} />
            Create group
          </p>
          <h1 className="mt-1 text-[24px] font-bold">Create group</h1>
          <div className="mt-4 flex items-center gap-3">
            <Avatar user={me} size={40} />
            <div>
              <p className="text-[15px] font-semibold">{me.name}</p>
              <p className="text-[13px] text-muted">Admin</p>
            </div>
          </div>
          <label className="mt-4 block">
            <span className="sr-only">Group name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={75} placeholder="Group name" className={`${field} h-14`} />
          </label>
          <label className="mt-3 block">
            <span className="sr-only">Choose privacy</span>
            <select value={privacy} onChange={(e) => setPrivacy(e.target.value)} className={`${field} h-14 ${privacy ? "" : "text-muted"}`}>
              <option value="" disabled>
                Choose privacy
              </option>
              <option value="public">Public: anyone can see who&apos;s in the group and what they post</option>
              <option value="private">Private: only members can see who&apos;s in the group and what they post</option>
            </select>
          </label>
          <div className="relative mt-3">
            <label className="block">
              <span className="sr-only">Invite friends</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Invite friends (optional)" className={`${field} h-14`} />
            </label>
            {matches.length > 0 && (
              <ul className="absolute inset-x-0 top-[60px] z-20 rounded-lg bg-card p-2 shadow-menu">
                {matches.map((f) => (
                  <li key={f.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setInvited((list) => [...list, f]);
                        setQ("");
                      }}
                      className="flex w-full items-center gap-3 rounded-md p-2 text-left text-[15px] font-medium hover:bg-hover"
                    >
                      <Avatar user={f} size={36} />
                      {f.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {invited.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {invited.map((p) => (
                <span key={p.id} className="flex items-center gap-1.5 rounded-full bg-blue-soft py-1 pl-1 pr-2 text-[13px] font-semibold text-link">
                  <Avatar user={p} size={20} />
                  {p.name}
                  <button type="button" aria-label={`Remove ${p.name}`} onClick={() => setInvited((list) => list.filter((x) => x.id !== p.id))}>
                    <CloseIcon width={12} height={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="border-t border-divider p-4">
          {error && <p className="mb-2 text-[13px] text-red">{error}</p>}
          <button
            disabled={!ready || pending}
            className="h-9 w-full rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:bg-disabled disabled:text-muted"
          >
            {pending ? "Creating..." : "Create"}
          </button>
        </div>
      </form>
      <Preview name={name} privacy={privacy} />
    </div>
  );
}

function Preview({ name, privacy }: { name: string; privacy: string }) {
  const Icon = privacy === "private" ? LockIcon : GlobeIcon;
  return (
    <div className="flex flex-1 justify-center p-4 lg:p-8">
      <div className="w-full max-w-[1000px] rounded-lg bg-card p-4 shadow-card">
        <p className="text-[17px] font-semibold">Desktop preview</p>
        <div className="mt-3 overflow-hidden rounded-lg border border-divider">
          <div className="relative grid aspect-[1250/400] place-items-center bg-[linear-gradient(135deg,#e7f3ff,#dbe7f6)] text-[#7ba0cf]">
            <GroupsIcon width={120} height={120} />
          </div>
          <div className="px-4 pb-2 pt-4">
            <p className={`text-[28px] font-bold leading-tight ${name.trim() ? "" : "text-muted/60"}`}>{name.trim() || "Group name"}</p>
            <p className="mt-1 flex items-center gap-1 text-[15px] text-muted">
              {privacy && <Icon width={14} height={14} />}
              {privacy === "private" ? "Private group" : privacy === "public" ? "Public group" : "Group privacy"} · 1 member
            </p>
            <div className="mt-4 flex gap-6 border-t border-divider pt-3 text-[15px] font-semibold text-muted">
              <span>About</span>
              <span>Posts</span>
              <span>Members</span>
              <span>Events</span>
            </div>
          </div>
          <div className="grid gap-4 bg-wash p-4 md:grid-cols-[1fr_300px]">
            <div className="space-y-3">
              <div className="h-[72px] rounded-lg bg-card" />
              <div className="h-[160px] rounded-lg bg-card" />
            </div>
            <div className="h-[180px] rounded-lg bg-card p-3">
              <p className="text-[17px] font-semibold">About</p>
              <span className="mt-3 block h-3 w-4/5 rounded-full bg-btn" />
              <span className="mt-2 block h-3 w-3/5 rounded-full bg-btn" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
