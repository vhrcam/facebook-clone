import "server-only";
import { randomUUID } from "node:crypto";
import type { Row } from "@libsql/client";
import { placeholders, run } from "./db";
import { mediaUrl } from "./media";
import type { Photo } from "./posts";
import { commentReactions } from "./reactions";
import { getUsers, type UserCard } from "./users";
import { parseGif, type Gif } from "@/components/feed/gif";
import type { CommentReaction, ReactionSummary } from "@/components/feed/reactions";

export type Comment = {
  id: string;
  postId: string;
  parentId: string | null;
  author: UserCard;
  text: string | null;
  photo: Photo | null;
  sticker: string | null;
  gif: Gif | null;
  createdAt: number;
  editedAt: number | null;
  reactions: ReactionSummary<CommentReaction>;
  replies: number;
};

export type CommentSort = "relevant" | "newest";

const COLS = "c.id, c.post_id, c.parent_id, c.author_id, c.text, c.sticker, c.gif, c.media_id, c.created_at, c.edited_at";
const SCORE = `((select count(*) from comment_reactions r where r.comment_id = c.id and r.type != 'dislike')
  + (select count(*) from comments x where x.parent_id = c.id))`;

async function hydrate(rows: Row[], viewerId: string): Promise<Comment[]> {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id as string);
  const mediaIds = rows.map((r) => r.media_id as string | null).filter((id): id is string => !!id);
  const [users, reactions, replies, media] = await Promise.all([
    getUsers(rows.map((r) => r.author_id as string)),
    commentReactions(ids, viewerId),
    run(`select parent_id, count(*) as n from comments where parent_id in (${placeholders(ids.length)}) group by parent_id`, ids),
    mediaIds.length ? run(`select id, width, height from media where id in (${placeholders(mediaIds.length)})`, mediaIds) : null,
  ]);
  const replyCount = new Map(replies.rows.map((r) => [r.parent_id as string, Number(r.n)]));
  const photos = new Map(
    (media?.rows ?? []).map((m) => [m.id as string, { id: m.id as string, url: mediaUrl(m.id as string)!, width: Number(m.width), height: Number(m.height) }]),
  );
  return rows
    .filter((r) => users.has(r.author_id as string))
    .map((r) => ({
      id: r.id as string,
      postId: r.post_id as string,
      parentId: (r.parent_id as string | null) ?? null,
      author: users.get(r.author_id as string)!,
      text: (r.text as string | null) || null,
      photo: r.media_id ? (photos.get(r.media_id as string) ?? null) : null,
      sticker: (r.sticker as string | null) ?? null,
      gif: parseGif(r.gif),
      createdAt: Number(r.created_at),
      editedAt: r.edited_at == null ? null : Number(r.edited_at),
      reactions: reactions.get(r.id as string)!,
      replies: replyCount.get(r.id as string) ?? 0,
    }));
}

export async function listComments(postId: string, viewerId: string, opts: { sort?: CommentSort; offset?: number; limit?: number } = {}) {
  const limit = opts.limit ?? 10;
  const order = opts.sort === "newest" ? "c.created_at desc" : `${SCORE} desc, c.created_at asc`;
  const { rows } = await run(`select ${COLS} from comments c where c.post_id = ? and c.parent_id is null order by ${order} limit ? offset ?`, [
    postId,
    limit + 1,
    opts.offset ?? 0,
  ]);
  return { comments: await hydrate(rows.slice(0, limit), viewerId), more: rows.length > limit };
}

export async function listReplies(parentId: string, viewerId: string) {
  const { rows } = await run(`select ${COLS} from comments c where c.parent_id = ? order by c.created_at asc`, [parentId]);
  return hydrate(rows, viewerId);
}

export async function topComments(postIds: string[], viewerId: string) {
  if (!postIds.length) return new Map<string, Comment>();
  const { rows } = await run(
    `select * from (select ${COLS}, row_number() over (partition by c.post_id order by ${SCORE} desc, c.created_at desc) as rn
     from comments c where c.post_id in (${placeholders(postIds.length)}) and c.parent_id is null) where rn = 1`,
    postIds,
  );
  return new Map((await hydrate(rows, viewerId)).map((c) => [c.postId, c]));
}

export async function getComment(id: string, viewerId: string) {
  const { rows } = await run(`select ${COLS} from comments c where c.id = ?`, [id]);
  return (await hydrate(rows, viewerId))[0] ?? null;
}

export async function commentInfo(id: string) {
  const { rows } = await run(
    "select c.post_id, c.parent_id, c.author_id, p.author_id as post_author from comments c join posts p on p.id = c.post_id where c.id = ?",
    [id],
  );
  const r = rows[0];
  return r
    ? { postId: r.post_id as string, parentId: (r.parent_id as string | null) ?? null, authorId: r.author_id as string, postAuthorId: r.post_author as string }
    : null;
}

export async function addComment(c: { postId: string; parentId: string | null; authorId: string; text: string | null; mediaId: string | null; sticker?: string | null; gif?: string | null }) {
  const id = randomUUID();
  await run("insert into comments (id, post_id, parent_id, author_id, text, sticker, gif, media_id, created_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?)", [
    id,
    c.postId,
    c.parentId,
    c.authorId,
    c.text,
    c.sticker ?? null,
    c.gif ?? null,
    c.mediaId,
    Date.now(),
  ]);
  return id;
}

export async function editComment(id: string, authorId: string, text: string) {
  const { rowsAffected } = await run("update comments set text = ?, edited_at = ? where id = ? and author_id = ?", [text, Date.now(), id, authorId]);
  return rowsAffected > 0;
}

export async function deleteComment(id: string) {
  await run("delete from comments where id = ?", [id]);
}
