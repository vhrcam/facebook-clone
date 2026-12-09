"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { useLive } from "@/components/live/LiveProvider";
import { liveComments, type LiveComment } from "./actions";

export function LiveComments({ postId }: { postId: string }) {
  const [list, setList] = useState<LiveComment[]>([]);
  const box = useRef<HTMLUListElement>(null);
  const load = useCallback(() => {
    liveComments(postId).then(setList);
  }, [postId]);

  useEffect(() => load(), [load]);
  useLive<{ type: "post"; postId: string }>("post", (e) => {
    if (e.postId === postId) load();
  });
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [list]);

  if (!list.length) return <p className="m-auto px-6 text-center text-[15px] text-muted">No comments yet. They&apos;ll show up here as people write them.</p>;
  return (
    <ul ref={box} className="thin-scrollbar flex-1 overflow-y-auto px-4 py-2">
      {list.map((c) => (
        <li key={c.id} className="flex items-start gap-2 py-1.5">
          <Avatar user={c} size={32} />
          <div className="min-w-0 rounded-2xl bg-input px-3 py-2">
            <p className="text-[13px] font-semibold">{c.name}</p>
            <p className="whitespace-pre-line break-words text-[15px]">{c.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
