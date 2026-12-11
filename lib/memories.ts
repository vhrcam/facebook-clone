import "server-only";
import { run } from "./db";
import { START_OF_TODAY } from "./notifications";
import { COLUMNS, hydrate, VISIBLE, type Post } from "./posts";

export type Memory = { yearsAgo: number; posts: Post[] };

const LOCAL = "p.created_at / 1000, 'unixepoch', 'localtime'";
const ON_THIS_DAY = `(p.author_id = ?1 or p.target_id = ?1 or exists (select 1 from post_tags t where t.post_id = p.id and t.user_id = ?1))
       and p.group_id is null and p.page_id is null and ${VISIBLE}
       and strftime('%m-%d', ${LOCAL}) = strftime('%m-%d', 'now', 'localtime')
       and strftime('%Y', ${LOCAL}) < strftime('%Y', 'now', 'localtime')`;

export async function onThisDay(viewerId: string): Promise<Memory[]> {
  const { rows } = await run(
    `select ${COLUMNS}, cast(strftime('%Y', 'now', 'localtime') as integer) - cast(strftime('%Y', ${LOCAL}) as integer) as years_ago
     from posts p
     where ${ON_THIS_DAY}
     order by p.created_at desc limit 40`,
    [viewerId],
  );
  const posts = await hydrate(rows, viewerId);
  const out: Memory[] = [];
  rows.forEach((r, i) => {
    const yearsAgo = Number(r.years_ago);
    const group = out.find((m) => m.yearsAgo === yearsAgo);
    if (group) group.posts.push(posts[i]);
    else out.push({ yearsAgo, posts: [posts[i]] });
  });
  return out;
}

export async function ensureMemoryNotifications(userId: string) {
  await run(
    `insert into notifications (id, user_id, actor_id, type, created_at)
     select lower(hex(randomblob(16))), ?1, ?1, 'memory', ${START_OF_TODAY}
     where (select memory_notifications from users where id = ?1) = 1
       and not exists (select 1 from notifications n where n.user_id = ?1 and n.type = 'memory' and n.created_at >= ${START_OF_TODAY})
       and exists (select 1 from posts p where ${ON_THIS_DAY})`,
    [userId],
  );
}

export async function memoryNotificationsOn(userId: string) {
  const { rows } = await run("select memory_notifications from users where id = ?", [userId]);
  return Number(rows[0]?.memory_notifications ?? 1) === 1;
}

export async function setMemoryNotifications(userId: string, on: boolean) {
  await run("update users set memory_notifications = ? where id = ?", [on ? 1 : 0, userId]);
}
