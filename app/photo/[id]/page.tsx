import { Suspense } from "react";
import { MeProvider } from "@/components/feed/me";
import { PhotoViewer } from "@/components/feed/PhotoViewer";
import { TopBarActions } from "@/components/shell/TopBar";
import { Unavailable } from "@/components/shell/Unavailable";
import { listComments } from "@/lib/comments";
import { photoPost } from "@/lib/posts";
import { currentUser } from "@/lib/session";

type Params = { params: Promise<{ id: string }> };

async function Photo({ params }: Params) {
  const { id } = await params;
  const me = await currentUser();
  const post = await photoPost(id, me.id);
  if (!post)
    return (
      <main className="min-h-screen">
        <Unavailable />
      </main>
    );
  const { comments, more } = await listComments(post.id, me.id);
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <PhotoViewer key={post.id} post={post} start={id} comments={comments} more={more} actions={<TopBarActions />} />
    </MeProvider>
  );
}

export default function PhotoPage({ params }: Params) {
  return (
    <Suspense fallback={<div className="h-screen bg-black" />}>
      <Photo params={params} />
    </Suspense>
  );
}
