import { Suspense } from "react";
import { MeProvider } from "@/components/feed/me";
import { TopBarActions } from "@/components/shell/TopBar";
import { reelFeed } from "@/lib/reels";
import { currentUser } from "@/lib/session";
import { ReelsViewer } from "./ReelsViewer";

async function Reels({ id }: { id?: Promise<string> }) {
  const me = await currentUser();
  const start = await id;
  const reels = await reelFeed(me.id, start);
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <ReelsViewer reels={reels} startId={start} actions={<TopBarActions />} />
    </MeProvider>
  );
}

export function ReelsPage({ id }: { id?: Promise<string> }) {
  return (
    <Suspense fallback={<div className="h-screen bg-black" />}>
      <Reels id={id} />
    </Suspense>
  );
}
