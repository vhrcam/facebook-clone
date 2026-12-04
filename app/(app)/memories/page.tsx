import type { Metadata } from "next";
import { Suspense } from "react";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { MeProvider } from "@/components/feed/me";
import { MemoryList } from "@/components/feed/Memories";
import { BellIcon } from "@/components/icons";
import { MemoriesColor } from "@/components/shell/SidebarIcons";
import { BRAND } from "@/lib/brand";
import { onThisDay } from "@/lib/memories";
import { currentUser } from "@/lib/session";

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
  const row = "flex w-full items-center gap-3 rounded-lg p-2 text-left text-[15px] font-semibold";
  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] md:block">
        <h1 className="px-4 pt-5 pb-3 text-2xl font-bold">Memories</h1>
        <div className="space-y-1 px-2">
          <div className={`${row} bg-hover`}>
            <span className="grid h-9 w-9 place-items-center">
              <MemoriesColor />
            </span>
            Memories Home
          </div>
          <button type="button" className={`${row} hover:bg-hover`}>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-btn text-text">
              <BellIcon width={20} height={20} />
            </span>
            Notifications
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-8">
        <div className="mx-auto max-w-[680px] space-y-4">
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
        </div>
      </main>
    </div>
  );
}
