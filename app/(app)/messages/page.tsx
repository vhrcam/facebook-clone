import { Suspense } from "react";
import { ConversationSkeleton } from "@/components/messenger/ConversationView";
import { MessengerChats } from "@/components/messenger/MessengerChats";
import { WideRedirect } from "@/components/messenger/WideRedirect";
import { listChats } from "@/lib/messages";
import { currentUser } from "@/lib/session";

async function Latest() {
  const me = await currentUser();
  const chats = await listChats(me.id);
  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col bg-card md:hidden">
        <MessengerChats meId={me.id} initial={chats} />
      </div>
      <div className="hidden min-w-0 flex-1 md:flex">
        <WideRedirect href={chats[0] ? `/messages/t/${chats[0].threadId}` : "/messages/new"} />
      </div>
    </>
  );
}

export default function MessagesHome() {
  return (
    <Suspense fallback={<ConversationSkeleton />}>
      <Latest />
    </Suspense>
  );
}
