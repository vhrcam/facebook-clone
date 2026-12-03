import { Suspense } from "react";
import { TopBarActions } from "@/components/shell/TopBar";
import { StoryFrame } from "@/components/stories/StoryFrame";
import { StoryViewer } from "@/components/stories/StoryViewer";
import { currentUser } from "@/lib/session";
import { storyTray } from "@/lib/stories";

type Params = { params: Promise<{ userId: string; storyId: string }> };

async function Viewer({ params }: Params) {
  const { userId, storyId } = await params;
  const me = await currentUser();
  return (
    <StoryViewer
      key={me.id}
      me={{ id: me.id, name: me.name, avatar: me.avatar }}
      initial={await storyTray(me.id)}
      userId={userId}
      storyId={storyId}
      actions={<TopBarActions />}
    />
  );
}

export default function StoryPage({ params }: Params) {
  return (
    <Suspense fallback={<StoryFrame panel={null} actions={null} dark>{null}</StoryFrame>}>
      <Viewer params={params} />
    </Suspense>
  );
}
