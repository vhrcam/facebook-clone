import "server-only";
import { randomUUID } from "node:crypto";
import { run } from "./db";
import { areFriends } from "./friends";
import { mediaUrl } from "./media";
import { CARD_COLUMNS, toCard } from "./users";

export type FriendList = { id: string; name: string; kind: string; count: number; preview: (string | null)[] };

const DEFAULTS: [kind: string, name: string][] = [
  ["close", "Close Friends"],
  ["acquaintances", "Acquaintances"],
  ["restricted", "Restricted"],
];

export const LIST_NOTES: Record<string, string> = {
  close: "Friends you want to see more of.",
  acquaintances: "Friends you may want to see less of.",
  restricted: "People who only see your public posts and posts you tag them in.",
  custom: "A list you made.",
};

async function ensureDefaults(userId: string) {
  const { rows } = await run("select kind from friend_lists where owner_id = ? and kind != 'custom'", [userId]);
  const have = new Set(rows.map((r) => r.kind as string));
  for (const [i, [kind, name]] of DEFAULTS.entries()) {
    if (!have.has(kind)) await run("insert into friend_lists (id, owner_id, name, kind, created_at) values (?, ?, ?, ?, ?)", [randomUUID(), userId, name, kind, i]);
  }
}

export async function friendLists(userId: string): Promise<FriendList[]> {
  await ensureDefaults(userId);
  const { rows } = await run(
    `select l.id, l.name, l.kind, (select count(*) from friend_list_members m where m.list_id = l.id) as count,
       (select group_concat(coalesce(u.avatar_id, ''), ',') from (select u.avatar_id from friend_list_members m join users u on u.id = m.user_id
         where m.list_id = l.id order by m.added_at desc limit 3) u) as preview
     from friend_lists l where l.owner_id = ? order by l.kind = 'custom', l.created_at`,
    [userId],
  );
  return rows.map((r) => ({
    id: r.id as string,
    name: r.name as string,
    kind: r.kind as string,
    count: Number(r.count),
    preview: r.preview ? String(r.preview).split(",").map((id) => mediaUrl(id || null)) : [],
  }));
}

export async function getFriendList(id: string, userId: string) {
  const { rows } = await run("select id, name, kind from friend_lists where id = ? and owner_id = ?", [id, userId]);
  const r = rows[0];
  if (!r) return null;
  const members = await run(
    `select ${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")} from friend_list_members m join users u on u.id = m.user_id
     where m.list_id = ? order by u.first_name, u.last_name`,
    [id],
  );
  return { id: r.id as string, name: r.name as string, kind: r.kind as string, members: members.rows.map(toCard) };
}

export async function createFriendList(userId: string, name: string) {
  const id = randomUUID();
  await run("insert into friend_lists (id, owner_id, name, kind, created_at) values (?, ?, ?, 'custom', ?)", [id, userId, name, Date.now()]);
  return id;
}

export async function deleteFriendList(id: string, userId: string) {
  const { rowsAffected } = await run("delete from friend_lists where id = ? and owner_id = ? and kind = 'custom'", [id, userId]);
  return rowsAffected > 0;
}

export async function setListMember(listId: string, userId: string, friendId: string, member: boolean) {
  const { rows } = await run("select 1 from friend_lists where id = ? and owner_id = ?", [listId, userId]);
  if (!rows.length) return false;
  if (!member) {
    await run("delete from friend_list_members where list_id = ? and user_id = ?", [listId, friendId]);
    return true;
  }
  if (!(await areFriends(userId, friendId))) return false;
  await run("insert or ignore into friend_list_members (list_id, user_id, added_at) values (?, ?, ?)", [listId, friendId, Date.now()]);
  return true;
}
