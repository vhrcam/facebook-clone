"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { Dialog } from "@/components/feed/Dialog";
import type { UserCard } from "@/lib/users";
import { mutedPeople, muteStories } from "./actions";

export function StorySettings({ onClose }: { onClose: () => void }) {
  const [people, setPeople] = useState<UserCard[] | null>(null);
  const [unmuted, setUnmuted] = useState<string[]>([]);

  useEffect(() => {
    let live = true;
    mutedPeople().then(
      (list) => live && setPeople(list),
      () => live && setPeople([]),
    );
    return () => {
      live = false;
    };
  }, []);

  const toggle = (id: string) => {
    const mute = unmuted.includes(id);
    const flip = (on: boolean) => setUnmuted((list) => (on ? [...list, id] : list.filter((x) => x !== id)));
    flip(!mute);
    muteStories(id, mute).catch(() => flip(mute));
  };

  return (
    <Dialog title="Story settings" onClose={onClose} width={548}>
      <div className="thin-scrollbar overflow-y-auto p-4">
        <h3 className="text-[17px] font-bold">Stories you&apos;ve muted</h3>
        <p className="text-[13px] text-muted">You won&apos;t see stories from people you mute. They aren&apos;t told when you mute or unmute them.</p>
        <div className="mt-2">
          {people === null ? (
            <div className="grid place-items-center py-6">
              <span className="h-8 w-8 animate-spin rounded-full border-4 border-btn border-t-blue" />
            </div>
          ) : people.length ? (
            people.map((p) => (
              <div key={p.id} className="flex items-center gap-3 py-2">
                <Avatar user={p} size={40} />
                <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{p.name}</span>
                <button type="button" onClick={() => toggle(p.id)} className="h-9 shrink-0 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press">
                  {unmuted.includes(p.id) ? "Mute" : "Unmute"}
                </button>
              </div>
            ))
          ) : (
            <p className="py-4 text-center text-[15px] text-muted">You haven&apos;t muted anyone&apos;s stories.</p>
          )}
        </div>
        <h3 className="mt-3 border-t border-line pt-4 text-[17px] font-bold">Story archive</h3>
        <p className="text-[13px] text-muted">Your stories are saved to your archive after they disappear, so you can look back at them. Only you can see your archive.</p>
        <Link href="/stories/archive" onClick={onClose} className="mt-3 flex h-9 items-center justify-center rounded-md bg-btn text-[15px] font-semibold hover:bg-press">
          Go to archive
        </Link>
      </div>
    </Dialog>
  );
}
