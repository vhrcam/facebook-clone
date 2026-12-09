import "server-only";
import { randomUUID } from "node:crypto";
import type { Row } from "@libsql/client";
import { topComments, type Comment } from "./comments";
import { batch, placeholders, run } from "./db";
import { liveByPosts, type LiveInfo } from "./livevideo";
import { mediaUrl } from "./media";
import { postReactions } from "./reactions";
import { getUsers, type UserCard } from "./users";
import { parseLifeEvent, type LifeEvent } from "@/components/feed/lifeEvents";
import type { ReactionSummary } from "@/components/feed/reactions";

export type Audience = "public" | "friends" | "only_me";
export const AUDIENCES: Audience[] = ["public", "friends", "only_me"];
export const isAudience = (a: unknown): a is Audience => AUDIENCES.includes(a as Audience);

export type Photo = { id: string; url: string; width: number; height: number; video?: { duration: number; poster: string | null } };

export type PostGroup = { id: string; slug: string; name: string; privacy: "public" | "private"; cover: string | null; member: boolean; admin: boolean };

export type PostPage = { id: string; slug: string; name: string; avatar: string | null };

export type PostBody = {
  id: string;
  author: UserCard;
  target: UserCard | null;
  group: PostGroup | null;
  page: PostPage | null;
  place: PostPage | null;
  lifeEvent: LifeEvent | null;
  live: LiveInfo | null;
  kind: string;
  text: string | null;
  background: string | null;
  feeling: string | null;
  audience: Audience;
  photos: Photo[];
  tags: UserCard[];
  createdAt: number;
  editedAt: number | null;
};

export type Post = PostBody & {
  shared: PostBody | null;
  sharedGone: boolean;
  reactions: ReactionSummary;
  comments: number;
  shares: number;
  saved: boolean;
  top: Comment | null;
  asOf: number;
};

export const COLUMNS =
  "p.id, p.author_id, p.target_id, p.group_id, p.page_id, p.place_id, p.life_event, p.kind, p.text, p.background, p.feeling, p.audience, p.shared_post_id, p.created_at, p.edited_at";

export const FRIENDS_OF_VIEWER = "(select user_b from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1)";

const groupOpenTo = (viewer: string) => `exists (select 1 from groups g where g.id = p.group_id
  and (g.privacy = 'public' or exists (select 1 from group_members m where m.group_id = g.id and m.user_id = ${viewer})))`;

export const VISIBLE = `(case when p.group_id is not null then ${groupOpenTo("?1")}
  else (p.author_id = ?1 or p.target_id = ?1 or p.audience = 'public'
  or (p.audience = 'friends' and (p.author_id in ${FRIENDS_OF_VIEWER} or p.target_id in ${FRIENDS_OF_VIEWER}
    or exists (select 1 from post_tags t where t.post_id = p.id and t.user_id = ?1)))) end)`;

export const numbered = (n: number, from: number) => Array.from({ length: n }, (_, i) => `?${i + from}`).join(", ");

function group<T>(rows: Row[], key: string, map: (r: Row) => T) {
  const out = new Map<string, T[]>();
  for (const r of rows) {
    const list = out.get(r[key] as string) ?? [];
    list.push(map(r));
    out.set(r[key] as string, list);
  }
  return out;
}

export async function hydrate(rows: Row[], viewerId: string): Promise<Post[]> {
  if (!rows.length) return [];
  const asOf = Number((await run("select cast(unixepoch('subsec') * 1000 as integer) as t")).rows[0].t);
  const sharedIds = [...new Set(rows.map((r) => r.shared_post_id as string | null).filter((id): id is string => !!id))];
  const sharedRows = sharedIds.length
    ? (await run(`select ${COLUMNS} from posts p where p.id in (${numbered(sharedIds.length, 2)}) and ${VISIBLE}`, [viewerId, ...sharedIds])).rows
    : [];
  const all = [...rows, ...sharedRows];
  const ids = [...new Set(all.map((r) => r.id as string))];
  const outer = rows.map((r) => r.id as string);
  const ph = placeholders(ids.length);
  const oph = placeholders(outer.length);
  const groupIds = [...new Set(all.map((r) => r.group_id as string | null).filter((id): id is string => !!id))];
  const pageIds = [...new Set(all.flatMap((r) => [r.page_id as string | null, r.place_id as string | null]).filter((id): id is string => !!id))];
  const [media, tags, reactions, comments, shares, saved, top, groupRows, pageRows, lives] = await Promise.all([
    run(
      `select pm.post_id, m.id, m.width, m.height, m.duration, m.poster_id from post_media pm join media m on m.id = pm.media_id
       where pm.post_id in (${ph}) order by pm.post_id, pm.position`,
      ids,
    ),
    run(`select post_id, user_id from post_tags where post_id in (${ph})`, ids),
    postReactions(outer, viewerId),
    run(`select post_id, count(*) as n from comments where post_id in (${oph}) group by post_id`, outer),
    run(`select shared_post_id, count(*) as n from posts where shared_post_id in (${oph}) group by shared_post_id`, outer),
    run(`select post_id from saved where user_id = ? and post_id in (${oph})`, [viewerId, ...outer]),
    topComments(outer, viewerId),
    groupIds.length
      ? run(
          `select g.id, g.slug, g.name, g.privacy, g.cover_id,
             (select role from group_members m where m.group_id = g.id and m.user_id = ?) as role
           from groups g where g.id in (${placeholders(groupIds.length)})`,
          [viewerId, ...groupIds],
        )
      : null,
    pageIds.length ? run(`select id, slug, name, avatar_id from pages where id in (${placeholders(pageIds.length)})`, pageIds) : null,
    liveByPosts(all.filter((r) => r.kind === "live").map((r) => r.id as string)),
  ]);
  const pagesBy = new Map(
    (pageRows?.rows ?? []).map((g) => [g.id as string, { id: g.id as string, slug: g.slug as string, name: g.name as string, avatar: mediaUrl(g.avatar_id as string | null) }]),
  );
  const groupsBy = new Map(
    (groupRows?.rows ?? []).map((g) => [
      g.id as string,
      { id: g.id as string, slug: g.slug as string, name: g.name as string, privacy: g.privacy as PostGroup["privacy"], cover: mediaUrl(g.cover_id as string | null), member: g.role != null, admin: g.role === "admin" },
    ]),
  );
  const users = await getUsers([
    ...all.flatMap((r) => [r.author_id as string, r.target_id as string | null]).filter((id): id is string => !!id),
    ...tags.rows.map((t) => t.user_id as string),
  ]);
  const photos = group(media.rows, "post_id", (r) => ({
    id: r.id as string,
    url: mediaUrl(r.id as string)!,
    width: Number(r.width),
    height: Number(r.height),
    ...(r.duration != null && { video: { duration: Number(r.duration), poster: mediaUrl(r.poster_id as string | null) } }),
  }));
  const tagsBy = group(tags.rows.filter((r) => users.has(r.user_id as string)), "post_id", (r) => users.get(r.user_id as string)!);
  const count = (res: typeof comments, key: string) => new Map(res.rows.map((r) => [r[key] as string, Number(r.n)]));
  const commentCount = count(comments, "post_id");
  const shareCount = count(shares, "shared_post_id");
  const savedSet = new Set(saved.rows.map((r) => r.post_id as string));

  const body = (r: Row): PostBody => ({
    id: r.id as string,
    author: users.get(r.author_id as string)!,
    target: r.target_id ? (users.get(r.target_id as string) ?? null) : null,
    group: r.group_id ? (groupsBy.get(r.group_id as string) ?? null) : null,
    page: r.page_id ? (pagesBy.get(r.page_id as string) ?? null) : null,
    place: r.place_id ? (pagesBy.get(r.place_id as string) ?? null) : null,
    lifeEvent: parseLifeEvent(r.life_event),
    live: lives.get(r.id as string) ?? null,
    kind: r.kind as string,
    text: (r.text as string | null) || null,
    background: (r.background as string | null) || null,
    feeling: (r.feeling as string | null) || null,
    audience: r.audience as Audience,
    photos: photos.get(r.id as string) ?? [],
    tags: tagsBy.get(r.id as string) ?? [],
    createdAt: Number(r.created_at),
    editedAt: r.edited_at == null ? null : Number(r.edited_at),
  });
  const sharedBy = new Map(sharedRows.map((r) => [r.id as string, body(r)]));

  return rows.map((r) => {
    const shared = r.shared_post_id ? (sharedBy.get(r.shared_post_id as string) ?? null) : null;
    return {
      ...body(r),
      shared,
      sharedGone: r.kind === "share" && !shared,
      reactions: reactions.get(r.id as string)!,
      comments: commentCount.get(r.id as string) ?? 0,
      shares: shareCount.get(r.id as string) ?? 0,
      saved: savedSet.has(r.id as string),
      top: top.get(r.id as string) ?? null,
      asOf,
    };
  });
}

export async function getPost(id: string, viewerId: string) {
  const { rows } = await run(`select ${COLUMNS} from posts p where p.id = ?2 and ${VISIBLE}`, [viewerId, id]);
  return (await hydrate(rows, viewerId))[0] ?? null;
}

export async function photoPost(mediaId: string, viewerId: string) {
  const { rows } = await run(
    `select ${COLUMNS} from posts p join post_media pm on pm.post_id = p.id where pm.media_id = ?2 and ${VISIBLE} order by p.created_at limit 1`,
    [viewerId, mediaId],
  );
  return (await hydrate(rows, viewerId))[0] ?? null;
}

export async function canSee(postId: string, viewerId: string) {
  const { rows } = await run(`select 1 from posts p where p.id = ?2 and ${VISIBLE}`, [viewerId, postId]);
  return rows.length > 0;
}

export async function postAudience(postId: string) {
  const { rows } = await run(
    `select u.id from users u join posts p on p.id = ?
     where case when p.group_id is not null then ${groupOpenTo("u.id")}
       else (p.author_id = u.id or p.target_id = u.id or p.audience = 'public'
       or (p.audience = 'friends' and (
         exists (select 1 from friendships f where (f.user_a = u.id and f.user_b in (p.author_id, p.target_id))
           or (f.user_b = u.id and f.user_a in (p.author_id, p.target_id)))
         or exists (select 1 from post_tags t where t.post_id = p.id and t.user_id = u.id)))) end`,
    [postId],
  );
  return rows.map((r) => r.id as string);
}

export async function postOwner(postId: string) {
  const { rows } = await run("select author_id, target_id, group_id, shared_post_id from posts where id = ?", [postId]);
  const r = rows[0];
  return r
    ? {
        authorId: r.author_id as string,
        targetId: (r.target_id as string | null) ?? null,
        groupId: (r.group_id as string | null) ?? null,
        sharedPostId: (r.shared_post_id as string | null) ?? null,
      }
    : null;
}

export type NewPost = {
  authorId: string;
  targetId?: string | null;
  groupId?: string | null;
  pageId?: string | null;
  placeId?: string | null;
  lifeEvent?: LifeEvent | null;
  kind?: string;
  text?: string | null;
  background?: string | null;
  feeling?: string | null;
  audience: Audience;
  photoIds?: string[];
  tagIds?: string[];
  sharedPostId?: string | null;
  createdAt?: number;
};

const mediaRows = (postId: string, photoIds: string[]) =>
  photoIds.map((m, i) => ({ sql: "insert into post_media (post_id, media_id, position) values (?, ?, ?)", args: [postId, m, i] }));

const tagRows = (postId: string, tagIds: string[]) =>
  [...new Set(tagIds)].map((u) => ({ sql: "insert or ignore into post_tags (post_id, user_id) values (?, ?)", args: [postId, u] }));

export async function createPost(p: NewPost) {
  const id = randomUUID();
  await batch([
    {
      sql: `insert into posts (id, author_id, target_id, group_id, page_id, place_id, life_event, kind, text, background, feeling, audience, shared_post_id, created_at)
            values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        p.authorId,
        p.targetId ?? null,
        p.groupId ?? null,
        p.pageId ?? null,
        p.placeId ?? null,
        p.lifeEvent ? JSON.stringify(p.lifeEvent) : null,
        p.kind ?? (p.sharedPostId ? "share" : "status"),
        p.text || null,
        p.background || null,
        p.feeling || null,
        p.audience,
        p.sharedPostId ?? null,
        p.createdAt ?? Date.now(),
      ],
    },
    ...mediaRows(id, p.photoIds ?? []),
    ...tagRows(id, p.tagIds ?? []),
  ]);
  return id;
}

export type PostEdit = {
  text: string | null;
  background: string | null;
  feeling: string | null;
  audience: Audience;
  photoIds: string[];
  tagIds: string[];
  placeId: string | null;
  lifeEvent: LifeEvent | null;
};

export async function updatePost(id: string, authorId: string, e: PostEdit) {
  const { rowsAffected } = await run(
    "update posts set text = ?, background = ?, feeling = ?, audience = ?, place_id = ?, life_event = ?, edited_at = ? where id = ? and author_id = ?",
    [e.text || null, e.background || null, e.feeling || null, e.audience, e.placeId, e.lifeEvent ? JSON.stringify(e.lifeEvent) : null, Date.now(), id, authorId],
  );
  if (!rowsAffected) return false;
  await batch([
    { sql: "delete from post_media where post_id = ?", args: [id] },
    { sql: "delete from post_tags where post_id = ?", args: [id] },
    ...mediaRows(id, e.photoIds),
    ...tagRows(id, e.tagIds),
  ]);
  return true;
}

export async function deletePost(id: string, userId: string) {
  const { rowsAffected } = await run(
    `delete from posts where id = ?1 and (author_id = ?2 or target_id = ?2
       or exists (select 1 from group_members m where m.group_id = posts.group_id and m.user_id = ?2 and m.role = 'admin'))`,
    [id, userId],
  );
  return rowsAffected > 0;
}

const ON_PROFILE = `(p.author_id = ?2 or p.target_id = ?2 or exists (select 1 from post_tags t where t.post_id = p.id and t.user_id = ?2))`;

export async function postYears(userId: string, viewerId: string) {
  const { rows } = await run(
    `select distinct strftime('%Y', p.created_at / 1000, 'unixepoch', 'localtime') as y from posts p
     where p.group_id is null and p.page_id is null and ${ON_PROFILE} and ${VISIBLE} order by y desc`,
    [viewerId, userId],
  );
  return rows.map((r) => Number(r.y));
}

export async function hideFromProfile(userId: string, postIds: string[]) {
  const at = Date.now();
  for (const id of postIds)
    await run(`insert or ignore into profile_hidden (user_id, post_id, hidden_at) select ?2, p.id, ?3 from posts p where p.id = ?1 and ${ON_PROFILE}`, [id, userId, at]);
}

export async function setSaved(postId: string, userId: string, saved: boolean) {
  if (saved) await run("insert or ignore into saved (user_id, post_id, saved_at) values (?, ?, ?)", [userId, postId, Date.now()]);
  else
    await batch([
      { sql: "delete from saved where user_id = ? and post_id = ?", args: [userId, postId] },
      { sql: "delete from saved_collection_items where post_id = ? and collection_id in (select id from saved_collections where owner_id = ?)", args: [postId, userId] },
    ]);
}

export async function setHidden(postId: string, userId: string, hidden: boolean) {
  if (hidden) await run("insert or ignore into hidden_posts (user_id, post_id, hidden_at) values (?, ?, ?)", [userId, postId, Date.now()]);
  else await run("delete from hidden_posts where user_id = ? and post_id = ?", [userId, postId]);
}

export async function savedPosts(userId: string) {
  const { rows } = await run(
    `select ${COLUMNS}, s.saved_at from saved s join posts p on p.id = s.post_id where s.user_id = ?1 and ${VISIBLE} order by s.saved_at desc limit 100`,
    [userId],
  );
  const list = await hydrate(rows, userId);
  return list.map((post, i) => ({ post, savedAt: Number(rows[i].saved_at) }));
}

export async function setDefaultAudience(userId: string, audience: Audience) {
  await run("update users set default_audience = ? where id = ?", [audience, userId]);
}

export async function ownedMedia(ids: string[], ownerId: string) {
  if (!ids.length) return [];
  const { rows } = await run(`select id from media where owner_id = ? and id in (${placeholders(ids.length)})`, [ownerId, ...ids]);
  const ok = new Set(rows.map((r) => r.id as string));
  return ids.filter((id) => ok.has(id));
}

export async function profilePhotos(userId: string, viewerId: string, limit = 60) {
  const { rows } = await run(
    `select m.id, m.width, m.height, p.id as post_id from posts p
     join post_media pm on pm.post_id = p.id join media m on m.id = pm.media_id
     where p.author_id = ?2 and p.group_id is null and p.page_id is null and m.duration is null and ${VISIBLE} order by p.created_at desc, pm.position limit ?3`,
    [viewerId, userId, limit],
  );
  return rows.map((r) => ({ id: r.id as string, url: mediaUrl(r.id as string)!, width: Number(r.width), height: Number(r.height), postId: r.post_id as string }));
}
