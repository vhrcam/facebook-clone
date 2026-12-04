"use client";

import type { Memory } from "@/lib/memories";
import { MemoriesColor } from "@/components/shell/SidebarIcons";
import { ShareIcon } from "./icons";
import { PostCard } from "./PostCard";
import { ShareButton } from "./Share";

const ago = (n: number) => `${n} year${n === 1 ? "" : "s"} ago`;
const day = (ms: number) => new Date(ms).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export function MemoryList({ memories }: { memories: Memory[] }) {
  if (!memories.length)
    return (
      <div className="flex flex-col items-center rounded-lg bg-card px-6 py-10 text-center shadow-card">
        <MemoriesColor />
        <div className="mt-3 text-[20px] font-bold">No memories to view today</div>
        <p className="mt-1 text-[15px] text-muted">Posts you shared or were tagged in on this day in past years will show up here.</p>
      </div>
    );
  return (
    <>
      <h2 className="pt-2 text-[20px] font-bold">On this day</h2>
      {memories.map((m) => (
        <section key={m.yearsAgo} aria-label={ago(m.yearsAgo)}>
          <div className="mb-2 flex items-center justify-between rounded-lg bg-card px-4 py-3 shadow-card">
            <div>
              <div className="text-[17px] font-bold">{ago(m.yearsAgo)}</div>
              <div className="text-[13px] text-muted" suppressHydrationWarning>
                {day(m.posts[0].createdAt)}
              </div>
            </div>
            <ShareButton post={m.posts[0]} className="flex h-9 items-center gap-1.5 rounded-md bg-blue px-3 text-[15px] font-semibold text-white hover:bg-blue-hover">
              <ShareIcon width={16} height={16} />
              Share
            </ShareButton>
          </div>
          {m.posts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </section>
      ))}
    </>
  );
}
