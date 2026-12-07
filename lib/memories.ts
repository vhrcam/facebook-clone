import "server-only";
import { run } from "./db";
import { COLUMNS, hydrate, VISIBLE, type Post } from "./posts";

export type Memory = { yearsAgo: number; posts: Post[] };

const LOCAL = "p.created_at / 1000, 'unixepoch', 'localtime'";

export async function onThisDay(viewerId: string): Promise<Memory[]> {
  const { rows } = await run(
    `select ${COLUMNS}, cast(strftime('%Y', 'now', 'localtime') as integer) - cast(strftime('%Y', ${LOCAL}) as integer) as years_ago
     from posts p
     where (p.author_id = ?1 or p.target_id = ?1 or exists (select 1 from post_tags t where t.post_id = p.id and t.user_id = ?1))
       and p.group_id is null and p.page_id is null and ${VISIBLE}
       and strftime('%m-%d', ${LOCAL}) = strftime('%m-%d', 'now', 'localtime')
       and strftime('%Y', ${LOCAL}) < strftime('%Y', 'now', 'localtime')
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
