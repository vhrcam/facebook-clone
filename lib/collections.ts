import "server-only";
import { randomUUID } from "node:crypto";
import { placeholders, run } from "./db";
import { mediaUrl } from "./media";
import { COLUMNS, hydrate, VISIBLE } from "./posts";

export type Collection = { id: string; name: string; count: number; cover: string | null };

export async function collections(userId: string): Promise<Collection[]> {
  const { rows } = await run(
    `select c.id, c.name, (select count(*) from saved_collection_items i where i.collection_id = c.id) as n,
       (select pm.media_id from saved_collection_items i join post_media pm on pm.post_id = i.post_id
        where i.collection_id = c.id order by i.added_at desc, pm.position limit 1) as cover
     from saved_collections c where c.owner_id = ? order by c.created_at desc`,
    [userId],
  );
  return rows.map((r) => ({ id: r.id as string, name: r.name as string, count: Number(r.n), cover: mediaUrl(r.cover as string | null) }));
}

export async function getCollection(userId: string, id: string) {
  const { rows } = await run("select id, name from saved_collections where id = ? and owner_id = ?", [id, userId]);
  return rows[0] ? { id: rows[0].id as string, name: rows[0].name as string } : null;
}

export async function collectionPosts(userId: string, id: string) {
  const { rows } = await run(
    `select ${COLUMNS}, i.added_at from saved_collection_items i join saved_collections c on c.id = i.collection_id
     join posts p on p.id = i.post_id where c.id = ?2 and c.owner_id = ?1 and ${VISIBLE} order by i.added_at desc`,
    [userId, id],
  );
  const list = await hydrate(rows, userId);
  return list.map((post, i) => ({ post, savedAt: Number(rows[i].added_at) }));
}

export async function memberships(userId: string, postIds: string[]) {
  const out = new Map<string, string[]>();
  if (!postIds.length) return out;
  const { rows } = await run(
    `select i.post_id, i.collection_id from saved_collection_items i join saved_collections c on c.id = i.collection_id
     where c.owner_id = ? and i.post_id in (${placeholders(postIds.length)})`,
    [userId, ...postIds],
  );
  for (const r of rows) out.set(r.post_id as string, [...(out.get(r.post_id as string) ?? []), r.collection_id as string]);
  return out;
}

export async function createCollection(userId: string, name: string) {
  const id = randomUUID();
  await run("insert into saved_collections (id, owner_id, name, created_at) values (?, ?, ?, ?)", [id, userId, name, Date.now()]);
  return id;
}

export async function renameCollection(userId: string, id: string, name: string) {
  const { rowsAffected } = await run("update saved_collections set name = ? where id = ? and owner_id = ?", [name, id, userId]);
  return rowsAffected > 0;
}

export async function deleteCollection(userId: string, id: string) {
  const { rowsAffected } = await run("delete from saved_collections where id = ? and owner_id = ?", [id, userId]);
  return rowsAffected > 0;
}

export async function setInCollection(userId: string, id: string, postId: string, on: boolean) {
  if (!(await getCollection(userId, id))) return false;
  if (!on) {
    await run("delete from saved_collection_items where collection_id = ? and post_id = ?", [id, postId]);
    return true;
  }
  const at = Date.now();
  await run("insert or ignore into saved (user_id, post_id, saved_at) values (?, ?, ?)", [userId, postId, at]);
  await run("insert or ignore into saved_collection_items (collection_id, post_id, added_at) values (?, ?, ?)", [id, postId, at]);
  return true;
}
