import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MeProvider } from "@/components/feed/me";
import { ConversationSkeleton, ConversationView } from "@/components/messenger/ConversationView";
import { conversation } from "@/lib/messages";
import { currentUser } from "@/lib/session";

async function Thread({ params }: { params: Promise<{ threadId: string }> }) {
  const { threadId } = await params;
  const me = await currentUser();
  const convo = /^[0-9a-f-]{36}$/.test(threadId) ? await conversation(me.id, threadId) : null;
  if (!convo) notFound();
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <ConversationView key={convo.threadId ?? convo.other.id} initial={convo} />
    </MeProvider>
  );
}

export default function ThreadPage({ params }: { params: Promise<{ threadId: string }> }) {
  return (
    <Suspense fallback={<ConversationSkeleton />}>
      <Thread params={params} />
    </Suspense>
  );
}
