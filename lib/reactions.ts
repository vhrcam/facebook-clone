import "server-only";
import { placeholders, run } from "./db";
import { CARD_COLUMNS, toCard } from "./users";
import { REACTION_TYPES, type CommentReaction, type ReactionSummary, type ReactionType } from "@/components/feed/reactions";

async function summaries<T>(table: "reactions" | "comment_reactions", key: "post_id" | "comment_id", ids: string[], viewerId: string) {
  const out = new Map<string, ReactionSummary<T>>(ids.map((id) => [id, { total: 0, top: [], mine: null }]));
  if (!ids.length) return out;
  const ph = placeholders(ids.length);
  const [counts, mine] = await Promise.all([
    run(`select ${key} as id, type, count(*) as n from ${table} where ${key} in (${ph}) and type != 'dislike' group by ${key}, type`, ids),
    run(`select ${key} as id, type from ${table} where user_id = ? and ${key} in (${ph})`, [viewerId, ...ids]),
  ]);
  const groups = new Map<string, [ReactionType, number][]>();
  for (const r of counts.rows) {
    const list = groups.get(r.id as string) ?? [];
    list.push([r.type as ReactionType, Number(r.n)]);
    groups.set(r.id as string, list);
  }
  for (const [id, list] of groups) {
    list.sort((a, b) => b[1] - a[1] || REACTION_TYPES.indexOf(a[0]) - REACTION_TYPES.indexOf(b[0]));
    const s = out.get(id)!;
    s.total = list.reduce((sum, [, n]) => sum + n, 0);
    s.top = list.slice(0, 3).map(([t]) => t);
  }
  for (const r of mine.rows) out.get(r.id as string)!.mine = r.type as T;
  return out;
}

export const postReactions = (ids: string[], viewerId: string) => summaries<ReactionType>("reactions", "post_id", ids, viewerId);

export const commentReactions = (ids: string[], viewerId: string) =>
  summaries<CommentReaction>("comment_reactions", "comment_id", ids, viewerId);

export async function setPostReaction(postId: string, userId: string, type: ReactionType | null) {
  if (!type) return run("delete from reactions where post_id = ? and user_id = ?", [postId, userId]);
  return run(
    "insert into reactions (post_id, user_id, type, created_at) values (?, ?, ?, ?) on conflict (post_id, user_id) do update set type = excluded.type",
    [postId, userId, type, Date.now()],
  );
}

export async function setCommentReaction(commentId: string, userId: string, type: CommentReaction | null) {
  if (!type) return run("delete from comment_reactions where comment_id = ? and user_id = ?", [commentId, userId]);
  return run(
    "insert into comment_reactions (comment_id, user_id, type, created_at) values (?, ?, ?, ?) on conflict (comment_id, user_id) do update set type = excluded.type",
    [commentId, userId, type, Date.now()],
  );
}

export async function reactors(postId: string) {
  const { rows } = await run(
    `select ${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")}, r.type from reactions r join users u on u.id = r.user_id
     where r.post_id = ? order by r.created_at desc limit 500`,
    [postId],
  );
  return rows.map((r) => ({ user: toCard(r), type: r.type as ReactionType }));
}
