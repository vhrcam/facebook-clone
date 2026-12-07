import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { ChatsSkeleton } from "@/components/messenger/ChatsPanel";
import { MessengerChats } from "@/components/messenger/MessengerChats";
import { listChats } from "@/lib/messages";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Messenger" };

async function Chats() {
  const me = await currentUser();
  return <MessengerChats key={me.id} meId={me.id} initial={await listChats(me.id)} />;
}

export default function MessagesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[calc(100dvh-92px)] overflow-hidden md:h-[calc(100vh-56px)]">
      <aside className="hidden w-[360px] shrink-0 flex-col bg-card shadow-[1px_0_0_var(--line)] md:flex">
        <Suspense fallback={<ChatsSkeleton />}>
          <Chats />
        </Suspense>
      </aside>
      <main className="flex min-w-0 flex-1 md:p-4">{children}</main>
    </div>
  );
}
