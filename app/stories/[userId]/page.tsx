import { redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUser } from "@/lib/session";
import { storyTray } from "@/lib/stories";

async function Jump({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  const me = await currentUser();
  const author = (await storyTray(me.id)).find((a) => a.user.id === userId);
  const story = author && (author.stories.find((s) => !s.seen) ?? author.stories[0]);
  return redirect(story ? `/stories/${userId}/${story.id}` : "/");
}

export default function UserStories({ params }: { params: Promise<{ userId: string }> }) {
  return (
    <Suspense>
      <Jump params={params} />
    </Suspense>
  );
}
