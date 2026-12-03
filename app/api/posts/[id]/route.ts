import { listComments } from "@/lib/comments";
import { canSee, getPost } from "@/lib/posts";
import { viewer } from "@/lib/session";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await viewer();
  if (!me) return Response.json(null, { status: 401 });
  const { id } = await params;
  const p = new URL(req.url).searchParams;
  if (p.has("comments")) {
    if (!(await canSee(id, me.id))) return Response.json(null, { status: 404 });
    const limit = Math.min(200, Math.max(1, Number(p.get("comments")) || 10));
    return Response.json(await listComments(id, me.id, { sort: p.get("sort") === "newest" ? "newest" : "relevant", limit }));
  }
  const post = await getPost(id, me.id);
  if (!post) return Response.json(null, { status: 404 });
  return Response.json({ reactions: post.reactions, comments: post.comments, shares: post.shares, top: post.top });
}
