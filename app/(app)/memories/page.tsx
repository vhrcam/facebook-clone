import type { Metadata } from "next";
import { Suspense } from "react";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { MeProvider } from "@/components/feed/me";
import { MemoryList } from "@/components/feed/Memories";
import { MemoriesColor } from "@/components/shell/SidebarIcons";
import { BRAND } from "@/lib/brand";
import { onThisDay } from "@/lib/memories";
import { currentUser } from "@/lib/session";
import { MemoriesShell } from "./MemoriesShell";

export const metadata: Metadata = { title: "Memories" };

async function Memories() {
  const me = await currentUser();
  const memories = await onThisDay(me.id);
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <MemoryList memories={memories} />
    </MeProvider>
  );
}

export default function MemoriesPage() {
  return (
    <MemoriesShell active="home">
      <section className="flex items-center gap-4 rounded-lg bg-card p-4 shadow-card">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-blue-soft">
          <MemoriesColor />
        </span>
        <div>
          <h2 className="text-[20px] font-bold">Your memories on {BRAND}</h2>
          <p className="text-[15px] text-muted">We hope you enjoy looking back and sharing your memories on {BRAND}, from the most recent to those long ago.</p>
        </div>
      </section>
      <Suspense fallback={<FeedSkeleton />}>
        <Memories />
      </Suspense>
    </MemoriesShell>
  );
}
