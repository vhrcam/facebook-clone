import "server-only";
import type { InValue } from "@libsql/client";
import { run } from "./db";
import { COLUMNS, FRIENDS_OF_VIEWER, hydrate, isAudience, VISIBLE, type Audience } from "./posts";

export type ProfileFilters = { year?: number; by?: "you" | "others"; privacy?: Audience };

export type FeedSource =
  | { kind: "home" }
  | ({ kind: "profile"; userId: string } & ProfileFilters)
  | { kind: "search"; q: string; media?: "photo" | "video" }
  | { kind: "group"; groupId: string }
  | { kind: "page"; pageId: string }
  | { kind: "groups" }
  | { kind: "videos" }
  | { kind: "feeds"; filter: "all" | "favorites" | "friends" | "groups" | "pages" };

const MY_GROUPS = "p.group_id in (select group_id from group_members where user_id = ?1)";
const MY_PAGES = "p.page_id in (select page_id from page_follows where user_id = ?1)";
const MINE_AND_FRIENDS = `(p.group_id is null and p.page_id is null and (p.author_id = ?1 or p.target_id = ?1 or p.author_id in ${FRIENDS_OF_VIEWER}))`;
const NOT_HIDDEN = "p.id not in (select post_id from hidden_posts where user_id = ?1)";
const CLOSE_FRIENDS = "(select m.user_id from friend_list_members m join friend_lists l on l.id = m.list_id where l.owner_id = ?1 and l.kind = 'close')";

const hasMedia = (video: boolean) =>
  `exists (select 1 from post_media pm join media m on m.id = pm.media_id where pm.post_id = p.id and m.duration is ${video ? "not " : ""}null)`;

export const PAGE_SIZE = 5;

const HOUR = 3_600_000;

const score = (epoch: string) => `(
  min((select count(*) from reactions r where r.post_id = p.id)
    + 2 * (select count(*) from comments c where c.post_id = p.id)
    + 3 * (select count(*) from posts s where s.shared_post_id = p.id), 40) * 0.25
  + min((select count(*) from reactions r join posts q on q.id = r.post_id where r.user_id = ?1 and q.author_id = p.author_id and q.id != p.id)
    + (select count(*) from comments c join posts q on q.id = c.post_id where c.author_id = ?1 and q.author_id = p.author_id and q.id != p.id), 20) * 0.3
  + (case when p.author_id = ?1 and ${epoch} - p.created_at < ${24 * HOUR} then 4 else 0 end)
  + (case when p.group_id is null and p.page_id is null then 2 else 0 end)
  - (${epoch} - p.created_at) / ${6 * HOUR}.0)`;

function profileFilters(get: (key: string) => string | null | undefined): ProfileFilters {
  const year = Number(get("year"));
  const by = get("by");
  const privacy = get("privacy");
  return {
    ...(year >= 1970 && year <= 9999 ? { year } : {}),
    ...(by === "you" || by === "others" ? { by } : {}),
    ...(isAudience(privacy) ? { privacy } : {}),
  };
}

export const profileSource = (userId: string, params: Record<string, string | string[] | undefined>): { kind: "profile"; userId: string } & ProfileFilters => ({
  kind: "profile",
  userId,
  ...profileFilters((key) => [params[key]].flat()[0]),
});

export function parseSource(params: URLSearchParams): FeedSource {
  const kind = params.get("kind");
  if (kind === "profile") return { kind, userId: params.get("user") ?? "", ...profileFilters((key) => params.get(key)) };
  if (kind === "search") {
    const media = params.get("media");
    return { kind, q: params.get("q") ?? "", ...(media === "photo" || media === "video" ? { media } : {}) };
  }
  if (kind === "videos") return { kind };
  if (kind === "feeds") {
    const filter = params.get("filter");
    return { kind, filter: filter === "favorites" || filter === "friends" || filter === "groups" || filter === "pages" ? filter : "all" };
  }
  if (kind === "group") return { kind, groupId: params.get("group") ?? "" };
  if (kind === "page") return { kind, pageId: params.get("page") ?? "" };
  if (kind === "groups") return { kind };
  return { kind: "home" };
}

export async function feedPage(source: FeedSource, viewerId: string, cursor: string | null, limit = PAGE_SIZE) {
  const args: InValue[] = [viewerId];
  const arg = (v: InValue) => `?${args.push(v)}`;
  let where = `${VISIBLE} and p.kind != 'reel'`;
  if (source.kind === "home" || (source.kind === "feeds" && source.filter === "all")) {
    where += ` and (${MY_GROUPS} or ${MINE_AND_FRIENDS} or ${MY_PAGES}) and ${NOT_HIDDEN}`;
  } else if (source.kind === "feeds") {
    if (source.filter === "friends") where += ` and ${MINE_AND_FRIENDS} and ${NOT_HIDDEN}`;
    if (source.filter === "groups") where += ` and ${MY_GROUPS} and ${NOT_HIDDEN}`;
    if (source.filter === "pages") where += ` and ${MY_PAGES} and ${NOT_HIDDEN}`;
    if (source.filter === "favorites") where += ` and p.author_id in ${CLOSE_FRIENDS} and p.page_id is null and (p.group_id is null or ${MY_GROUPS}) and ${NOT_HIDDEN}`;
  } else if (source.kind === "profile") {
    const user = arg(source.userId);
    where += ` and p.group_id is null and p.page_id is null and (p.author_id = ${user} or p.target_id = ${user} or exists (select 1 from post_tags pt where pt.post_id = p.id and pt.user_id = ${user}))
      and p.id not in (select post_id from profile_hidden where user_id = ${user})`;
    if (source.year) where += ` and strftime('%Y', p.created_at / 1000, 'unixepoch', 'localtime') = ${arg(String(source.year))}`;
    if (source.by) where += ` and p.author_id ${source.by === "you" ? "=" : "!="} ${user}`;
    if (source.privacy && source.userId === viewerId) where += ` and p.audience = ${arg(source.privacy)}`;
  } else if (source.kind === "group") {
    where += ` and p.group_id = ${arg(source.groupId)}`;
  } else if (source.kind === "page") {
    where += ` and p.page_id = ${arg(source.pageId)}`;
  } else if (source.kind === "videos") {
    where += ` and ${hasMedia(true)}`;
  } else if (source.kind === "groups") {
    where += ` and ${MY_GROUPS} and ${NOT_HIDDEN}`;
  } else {
    const q = source.q.trim();
    if (!q) return { posts: [], next: null };
    where += ` and p.text like ${arg(`%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`)} escape '\\'`;
    if (source.media) where += ` and ${hasMedia(source.media === "video")}`;
  }
  if (source.kind === "home") {
    const [epoch, offset] = cursor?.startsWith("r") ? cursor.slice(1).split("_").map(Number) : [Number((await run("select cast(unixepoch('subsec') * 1000 as integer) as t")).rows[0].t), 0];
    const { rows } = await run(
      `select ${COLUMNS}, ${score(arg(epoch))} as score from posts p where ${where} and p.created_at <= ?${args.length}
       order by score desc, p.id desc limit ${arg(limit + 1)} offset ${arg(offset)}`,
      args,
    );
    return { posts: await hydrate(rows.slice(0, limit), viewerId), next: rows.length > limit ? `r${epoch}_${offset + limit}` : null };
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
