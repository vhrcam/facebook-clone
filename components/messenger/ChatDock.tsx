import { Suspense } from "react";
import { Compose } from "@/components/feed/Compose";
import { MeProvider } from "@/components/feed/me";
import { currentUser } from "@/lib/session";
import { Dock } from "./Dock";

async function SignedIn({ chats }: { chats: boolean }) {
  const me = await currentUser();
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      {chats && <Dock />}
      <Compose />
    </MeProvider>
  );
}

export function ChatDock({ chats = true }: { chats?: boolean }) {
  return (
    <Suspense fallback={null}>
      <SignedIn chats={chats} />
    </Suspense>
  );
}
