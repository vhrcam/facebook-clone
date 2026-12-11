import type { Metadata } from "next";
import { Suspense } from "react";
import { MemoryNotifications } from "@/components/feed/MemoryNotifications";
import { memoryNotificationsOn } from "@/lib/memories";
import { currentUser } from "@/lib/session";
import { MemoriesShell } from "../MemoriesShell";

export const metadata: Metadata = { title: "Memories" };

async function Choice() {
  const me = await currentUser();
  return <MemoryNotifications initial={await memoryNotificationsOn(me.id)} />;
}

export default function MemoryNotificationsPage() {
  return (
    <MemoriesShell active="notifications">
      <section className="rounded-lg bg-card shadow-card">
        <div className="px-4 pt-4">
          <h2 className="text-[20px] font-bold">Notifications</h2>
          <p className="mt-1 text-[15px] text-muted">Choose whether we let you know when you have memories to look back on.</p>
        </div>
        <Suspense fallback={<div className="h-[148px]" />}>
          <Choice />
        </Suspense>
      </section>
    </MemoriesShell>
  );
}
