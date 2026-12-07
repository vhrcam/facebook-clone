import type { Metadata } from "next";
import { Suspense } from "react";
import { TopBarActions } from "@/components/shell/TopBar";
import { StoryArchive } from "@/components/stories/StoryArchive";
import { StoryFrame } from "@/components/stories/StoryFrame";
import { currentUser } from "@/lib/session";
import { archivedStories } from "@/lib/stories";

export const metadata: Metadata = { title: "Story archive" };

async function Archive() {
  const me = await currentUser();
  return <StoryArchive stories={await archivedStories(me.id)} actions={<TopBarActions />} />;
}

export default function ArchivePage() {
  return (
    <Suspense fallback={<StoryFrame panel={null} actions={null}>{null}</StoryFrame>}>
      <Archive />
    </Suspense>
  );
}
