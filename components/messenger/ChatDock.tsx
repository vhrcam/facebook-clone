import { Suspense } from "react";
import { MeProvider } from "@/components/feed/me";
import { currentUser } from "@/lib/session";
import { Dock } from "./Dock";

async function SignedIn() {
  const me = await currentUser();
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <Dock />
    </MeProvider>
  );
}

export function ChatDock() {
  return (
    <Suspense fallback={null}>
      <SignedIn />
    </Suspense>
  );
}
