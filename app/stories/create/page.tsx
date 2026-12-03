import { Suspense } from "react";
import { TopBarActions } from "@/components/shell/TopBar";
import { CreateStory } from "@/components/stories/CreateStory";
import { StoryFrame } from "@/components/stories/StoryFrame";
import { currentUser } from "@/lib/session";

async function Create() {
  const me = await currentUser();
  return <CreateStory key={me.id} me={{ id: me.id, name: me.name, avatar: me.avatar }} actions={<TopBarActions />} />;
}

export default function CreateStoryPage() {
  return (
    <Suspense fallback={<StoryFrame panel={null} actions={null}>{null}</StoryFrame>}>
      <Create />
    </Suspense>
  );
}
