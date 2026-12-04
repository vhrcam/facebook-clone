"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { createEvent } from "@/app/(app)/events/actions";
import { Avatar } from "@/components/Avatar";
import { CameraIcon, ChevronRight, GlobeIcon, LockIcon } from "@/components/icons";
import { fullDate, privacyText } from "./format";
import { EventIcon } from "./icons";

type Me = { name: string; firstName: string; username: string; avatar: string | null };

const field = "h-14 w-full rounded-md border border-divider bg-card px-3 text-[17px] outline-none focus:border-blue";
const label = "mb-1 block text-[13px] text-muted";

export function CreateEvent({ me }: { me: Me }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [cover, setCover] = useState<{ file: File; url: string } | null>(null);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("19:00");
  const [hasEnd, setHasEnd] = useState(false);
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("21:00");
  const [online, setOnline] = useState(false);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [privacy, setPrivacy] = useState("public");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => () => void (cover && URL.revokeObjectURL(cover.url)), [cover]);

  const startsAt = date && time ? new Date(`${date}T${time}`).getTime() : NaN;
  const endsAt = hasEnd && endDate && endTime ? new Date(`${endDate}T${endTime}`).getTime() : null;
  const ready = name.trim() && Number.isFinite(startsAt);
  const shownPrivacy = privacyText(privacy, me.firstName);

  const submit = () => {
    const form = new FormData();
    form.set("name", name);
    form.set("startsAt", String(startsAt));
    if (endsAt !== null) form.set("endsAt", String(endsAt));
    form.set("online", online ? "1" : "0");
    form.set("location", location);
    form.set("description", description);
    form.set("privacy", privacy);
    if (cover) form.set("cover", cover.file);
    start(async () => {
      const result = await createEvent(form);
      if ("error" in result) setError(result.error ?? null);
      else router.push(`/events/${result.id}`);
    });
  };

  return (
    <div className="flex min-h-[calc(100vh-56px)] flex-col lg:flex-row">
      <div className="flex w-full shrink-0 flex-col bg-card shadow-[1px_0_2px_var(--shadow)] lg:sticky lg:top-14 lg:h-[calc(100vh-56px)] lg:w-[360px]">
        <div className="thin-scrollbar flex-1 space-y-3 overflow-y-auto p-4">
          <p className="flex items-center gap-1 text-[13px] text-muted">
            <Link href="/events" className="hover:underline">
              Events
            </Link>
            <ChevronRight width={12} height={12} />
            Create event
          </p>
          <h1 className="text-[24px] font-bold leading-tight">Create event</h1>
          <div className="flex items-center gap-3">
            <Avatar user={me} size={40} />
            <div>
              <p className="text-[15px] font-semibold">{me.name}</p>
              <p className="text-[13px] text-muted">Host · Your profile</p>
            </div>
          </div>
          <input
            ref={input}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) setCover({ file, url: URL.createObjectURL(file) });
            }}
          />
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-btn text-[15px] font-semibold hover:bg-press"
          >
            <CameraIcon width={16} height={16} />
            {cover ? "Change cover photo" : "Add cover photo"}
          </button>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="Event name" aria-label="Event name" className={field} />
          <div className="grid grid-cols-2 gap-2">
            <label>
              <span className={label}>Start date</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Start date" className={`${field} text-[15px]`} />
            </label>
            <label>
              <span className={label}>Start time</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Start time" className={`${field} text-[15px]`} />
            </label>
          </div>
          {hasEnd ? (
            <div className="grid grid-cols-2 gap-2">
              <label>
                <span className={label}>End date</span>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} aria-label="End date" className={`${field} text-[15px]`} />
              </label>
              <label>
                <span className={label}>End time</span>
                <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} aria-label="End time" className={`${field} text-[15px]`} />
              </label>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setHasEnd(true);
                setEndDate(date);
              }}
              className="text-[15px] font-semibold text-link hover:underline"
            >
              + End date and time
            </button>
          )}
          <label className="block">
            <span className={label}>Is it in person or virtual?</span>
            <select value={online ? "virtual" : "in_person"} onChange={(e) => setOnline(e.target.value === "virtual")} className={field}>
              <option value="in_person">In person</option>
              <option value="virtual">Virtual</option>
            </select>
          </label>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={online ? "Add a link (optional)" : "Add location"}
            aria-label="Location"
            className={field}
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="What are the details?"
            aria-label="Details"
            className="w-full resize-none rounded-md border border-divider bg-card p-3 text-[17px] outline-none focus:border-blue"
          />
          <label className="block">
            <span className={label}>Who can see it?</span>
            <select value={privacy} onChange={(e) => setPrivacy(e.target.value)} aria-label="Who can see it?" className={field}>
              <option value="public">Public</option>
              <option value="friends">Friends</option>
              <option value="private">Private</option>
            </select>
          </label>
        </div>
        <div className="border-t border-divider p-4">
          {error && <p className="mb-2 text-[13px] text-red">{error}</p>}
          <button
            disabled={!ready || pending}
            onClick={submit}
            className="h-9 w-full rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:bg-disabled disabled:text-muted"
          >
            {pending ? "Creating..." : "Create event"}
          </button>
        </div>
      </div>
      <div className="flex flex-1 justify-center p-4 lg:p-8">
        <div className="w-full max-w-[1000px] rounded-lg bg-card p-4 shadow-card">
          <p className="text-[17px] font-semibold">Desktop preview</p>
          <div className="mt-3 overflow-hidden rounded-lg border border-divider">
            <div className="grid aspect-[1100/420] place-items-center overflow-hidden bg-[linear-gradient(135deg,#ffe3e8,#e7f0ff)] text-[#e4899a]">
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover.url} alt="" className="h-full w-full object-cover" />
              ) : (
                <EventIcon name="calendar" width={96} height={96} />
              )}
            </div>
            <div className="p-4">
              <p className={`text-[15px] font-semibold uppercase ${Number.isFinite(startsAt) ? "text-[#e41e3f]" : "text-muted/60"}`}>
                {Number.isFinite(startsAt) ? fullDate(startsAt, endsAt) : "Date and time"}
              </p>
              <p className={`mt-1 text-[28px] font-bold leading-tight ${name.trim() ? "" : "text-muted/60"}`}>{name.trim() || "Event name"}</p>
              <p className={`mt-1 text-[17px] ${location.trim() ? "text-muted" : "text-muted/60"}`}>{location.trim() || (online ? "Online" : "Location")}</p>
              <div className="mt-4 border-t border-divider pt-3 text-[15px]">
                <p className="flex items-center gap-2">
                  <Avatar user={me} size={20} /> Event by <b className="font-semibold">{me.name}</b>
                </p>
                <p className="mt-2 flex items-center gap-2">
                  {privacy === "public" ? <GlobeIcon width={18} height={18} /> : <LockIcon width={18} height={18} />}
                  {shownPrivacy.title} · <span className="text-muted">{shownPrivacy.text}</span>
                </p>
                {description.trim() && <p className="mt-3 whitespace-pre-line">{description}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
