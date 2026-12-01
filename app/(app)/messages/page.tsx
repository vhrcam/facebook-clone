import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ConversationSkeleton } from "@/components/messenger/ConversationView";
import { listChats } from "@/lib/messages";
import { currentUser } from "@/lib/session";

async function Latest() {
  const me = await currentUser();
  const [chat] = await listChats(me.id, { limit: 1 });
  return redirect(chat ? `/messages/t/${chat.threadId}` : "/messages/new");
}

export default function MessagesHome() {
  return (
    <Suspense fallback={<ConversationSkeleton />}>
      <Latest />
    </Suspense>
  );
}
