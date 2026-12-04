import "server-only";
import type { InValue } from "@libsql/client";
import { run } from "./db";
import { COLUMNS, FRIENDS_OF_VIEWER, hydrate, VISIBLE } from "./posts";

export type FeedSource =
  | { kind: "home" }
  | { kind: "profile"; userId: string }
  | { kind: "search"; q: string }
  | { kind: "group"; groupId: string }
  | { kind: "groups" };

export const PAGE_SIZE = 5;

export function parseSource(params: URLSearchParams): FeedSource {
  const kind = params.get("kind");
  if (kind === "profile") return { kind, userId: params.get("user") ?? "" };
  if (kind === "search") return { kind, q: params.get("q") ?? "" };
  if (kind === "group") return { kind, groupId: params.get("group") ?? "" };
  if (kind === "groups") return { kind };
  return { kind: "home" };
}

export async function feedPage(source: FeedSource, viewerId: string, cursor: string | null, limit = PAGE_SIZE) {
  const args: InValue[] = [viewerId];
  const arg = (v: InValue) => `?${args.push(v)}`;
  let where = VISIBLE;
  if (source.kind === "home") {
    where += ` and (p.group_id in (select group_id from group_members where user_id = ?1)
        or (p.group_id is null and (p.author_id = ?1 or p.target_id = ?1 or p.author_id in ${FRIENDS_OF_VIEWER})))
      and p.id not in (select post_id from hidden_posts where user_id = ?1)`;
  } else if (source.kind === "profile") {
    const user = arg(source.userId);
    where += ` and p.group_id is null and (p.author_id = ${user} or p.target_id = ${user} or exists (select 1 from post_tags pt where pt.post_id = p.id and pt.user_id = ${user}))`;
  } else if (source.kind === "group") {
    where += ` and p.group_id = ${arg(source.groupId)}`;
  } else if (source.kind === "groups") {
    where += ` and p.group_id in (select group_id from group_members where user_id = ?1)
      and p.id not in (select post_id from hidden_posts where user_id = ?1)`;
  } else {
    const q = source.q.trim();
    if (!q) return { posts: [], next: null };
    where += ` and p.text like ${arg(`%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`)} escape '\\'`;
  }
  const [at, id] = cursor?.split("_") ?? [];
  if (at && id) {
    const a = arg(Number(at));
    where += ` and (p.created_at < ${a} or (p.created_at = ${a} and p.id < ${arg(id)}))`;
  }
  const { rows } = await run(`select ${COLUMNS} from posts p where ${where} order by p.created_at desc, p.id desc limit ${arg(limit + 1)}`, args);
  const posts = await hydrate(rows.slice(0, limit), viewerId);
  const last = posts[posts.length - 1];
  return { posts, next: rows.length > limit && last ? `${last.createdAt}_${last.id}` : null };
}
