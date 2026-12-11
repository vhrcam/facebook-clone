import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { NotificationSections } from "@/components/shell/NotificationList";
import { ensureMemoryNotifications } from "@/lib/memories";
import { ensureBirthdayNotifications, listNotifications, markSeen } from "@/lib/notifications";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Notifications" };

async function All() {
  await connection();
  const user = await currentUser();
  await Promise.all([ensureBirthdayNotifications(user.id), ensureMemoryNotifications(user.id)]);
  const list = await listNotifications(user.id, { limit: 100 });
  await markSeen(user.id);
  return <NotificationSections list={list} />;
}

export default function NotificationsPage() {
  return (
    <main className="mx-auto max-w-[680px] px-2 py-4">
      <section className="rounded-lg bg-card p-2 shadow-card">
        <h1 className="px-2 pb-2 pt-1 text-[24px] font-bold">Notifications</h1>
        <Suspense fallback={<div className="h-96" />}>
          <All />
        </Suspense>
      </section>
    </main>
  );
}
