import "server-only";
import type { Row } from "@libsql/client";
import { placeholders, run } from "./db";
import { mediaUrl } from "./media";

export type UserCard = { id: string; name: string; firstName: string; username: string; avatar: string | null; gender: string };

export type Profile = UserCard & {
  lastName: string;
  cover: string | null;
  avatarId: string | null;
  coverId: string | null;
  bio: string | null;
  work: string | null;
  school: string | null;
  city: string | null;
  hometown: string | null;
  relationship: string | null;
  partner: UserCard | null;
  pendingPartner: UserCard | null;
  relationshipSince: string | null;
  birthday: string;
  lastActiveAt: number | null;
  createdAt: number;
};

export const CARD_COLUMNS = "id, first_name, last_name, username, avatar_id, gender";

export const toCard = (r: Row): UserCard => ({
  id: r.id as string,
  name: `${r.first_name} ${r.last_name}`,
  firstName: r.first_name as string,
  username: r.username as string,
  avatar: mediaUrl(r.avatar_id as string | null),
  gender: r.gender as string,
});

export const pronoun = (gender: string) => (gender === "male" ? "his" : gender === "female" ? "her" : "their");
export const objectPronoun = (gender: string) => (gender === "male" ? "him" : gender === "female" ? "her" : "them");

export async function getUser(id: string) {
  const { rows } = await run(`select ${CARD_COLUMNS} from users where id = ?`, [id]);
  return rows[0] ? toCard(rows[0]) : null;
}

export async function getUsers(ids: string[]) {
  const unique = [...new Set(ids)];
  const map = new Map<string, UserCard>();
  if (!unique.length) return map;
  const { rows } = await run(`select ${CARD_COLUMNS} from users where id in (${placeholders(unique.length)})`, unique);
  for (const r of rows) map.set(r.id as string, toCard(r));
  return map;
}

export async function getProfile(username: string): Promise<Profile | null> {
  const { rows } = await run("select * from users where username = ?", [username.toLowerCase()]);
  const r = rows[0];
  if (!r) return null;
  const named = r.partner_id ? await getUser(r.partner_id as string) : null;
  const agreed = named && (await run("select 1 from users where id = ? and partner_id = ? and relationship is ?", [named.id, r.id, r.relationship])).rows.length > 0;
  return {
    ...toCard(r),
    lastName: r.last_name as string,
    cover: mediaUrl(r.cover_id as string | null),
    avatarId: (r.avatar_id as string | null) ?? null,
    coverId: (r.cover_id as string | null) ?? null,
    bio: (r.bio as string | null) ?? null,
    work: (r.work as string | null) ?? null,
    school: (r.school as string | null) ?? null,
    city: (r.city as string | null) ?? null,
    hometown: (r.hometown as string | null) ?? null,
    relationship: (r.relationship as string | null) ?? null,
    partner: agreed ? named : null,
    pendingPartner: agreed ? null : named,
    relationshipSince: (r.relationship_since as string | null) ?? null,
    birthday: r.birthday as string,
    lastActiveAt: r.last_active_at == null ? null : Number(r.last_active_at),
    createdAt: Number(r.created_at),
  };
}

export async function searchUsers(q: string, limit = 8) {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0, 3);
  if (!words.length) return [];
  const where = words.map(() => "(lower(first_name) like ? or lower(last_name) like ?)").join(" and ");
  const args = words.flatMap((w) => [`${w}%`, `${w}%`]);
  const { rows } = await run(`select ${CARD_COLUMNS} from users where ${where} order by first_name, last_name limit ?`, [...args, limit]);
  return rows.map(toCard);
}

export async function touchActive(userId: string) {
  await run("update users set last_active_at = ? where id = ?", [Date.now(), userId]);
}
