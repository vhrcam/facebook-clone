import { notFound } from "next/navigation";
import { Unavailable } from "@/components/shell/Unavailable";
import { listComments } from "@/lib/comments";
import { getPost } from "@/lib/posts";
import { currentUser } from "@/lib/session";
import { MeProvider } from "./me";
import { PostDetail, PostModal } from "./PostDetail";

export async function PostView({ params, modal }: { params: Promise<{ id: string }>; modal?: boolean }) {
  const { id } = await params;
  const me = await currentUser();
  const post = /^[0-9a-f-]{36}$/.test(id) ? await getPost(id, me.id) : null;
  if (!post && !modal) notFound();
  if (!post)
    return (
      <PostModal title="">
        <div className="pb-10">
          <Unavailable />
        </div>
      </PostModal>
    );
  const { comments, more } = await listComments(post.id, me.id);
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <PostDetail post={post} comments={comments} more={more} modal={modal} />
    </MeProvider>
  );
}
