import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import type { InStatement } from "@libsql/client";
import { batch, placeholders, run } from "../lib/db";
import { saveImage, UPLOADS } from "../lib/media";
import { fetchCached, pick, rng, TEST_EMAIL } from "./seed-utils";

const MINE = [
  "Best pizza in town, no contest 🍕",
  "Finally finished the 1000-piece puzzle. Never again 😂",
  "Sunday hike done ✅ My legs are going to hate me tomorrow",
  "First day at the new job! Wish me luck",
  "Game night champions 🏆",
  "This view never gets old 🏔️",
  "Road trip playlist is ready. Who's driving? 🚗",
  "Tried a new recipe tonight and it actually worked",
  "Lazy Saturday with a good book 📚",
  "Concert last night was unreal 🎶",
  "Coffee and sunshine kind of morning ☀️",
  "Beach day with the crew 🌊",
  "New haircut, who dis 💇",
  "Ran my first 5K today!",
  "Movie marathon weekend 🍿",
];

const TAGGED = ["Great catching up today!", "Best road trip ever, no question", "Couldn't ask for a better adventure buddy"];

const PHOTOS = [10, 28, 42, 101, 129, 164, 177, 184, 218, 237, 287, 306];
const YEARS = [1, 2, 3, 5, 7];
const FIRST = -3;
const LAST = 14;

async function main() {
  const r = rng(77);
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const riley = (await run("select id from users where email = ?", [TEST_EMAIL])).rows[0].id as string;
  const friends = (
    await run("select user_b as id from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1 order by 1", [riley])
  ).rows.map((f) => f.id as string);

  const texts = [...MINE, ...TAGGED];
  const old = await run(`select id from posts where text in (${placeholders(texts.length)}) and created_at < ?`, [...texts, Date.now() - 300 * 86_400_000]);
  const ids = old.rows.map((p) => p.id as string);
  if (ids.length) {
    const media = (await run(`select m.id, m.path from media m join post_media pm on pm.media_id = m.id where pm.post_id in (${placeholders(ids.length)})`, ids)).rows;
    await run(`delete from posts where id in (${placeholders(ids.length)})`, ids);
    if (media.length) {
      await run(`delete from media where id in (${placeholders(media.length)})`, media.map((m) => m.id as string));
      await Promise.all(media.map((m) => unlink(path.join(UPLOADS, m.path as string)).catch(() => {})));
    }
  }

  const statements: InStatement[] = [];
  let photo = 0;
  for (let offset = FIRST, i = 0; offset <= LAST; offset++, i++) {
    const at = new Date();
    at.setHours(int(9, 21), int(0, 59), int(0, 59), 0);
    at.setDate(at.getDate() + offset);
    at.setFullYear(at.getFullYear() - YEARS[i % YEARS.length]);
    const tagged = i % 6 === 4;
    const author = tagged ? pick(r, friends) : riley;
    const id = randomUUID();
    const text = tagged ? TAGGED[(i / 6) | 0] : MINE[i % MINE.length];
    statements.push({
      sql: "insert into posts (id, author_id, kind, text, audience, created_at) values (?, ?, 'status', ?, ?, ?)",
      args: [id, author, text, tagged || r() < 0.5 ? "friends" : "public", at.getTime()],
    });
    if (tagged) statements.push({ sql: "insert into post_tags (post_id, user_id) values (?, ?)", args: [id, riley] });
    if (i % 3 === 0) {
      const buf = await fetchCached(`https://picsum.photos/id/${PHOTOS[photo++ % PHOTOS.length]}/1080/810`);
      const media = buf ? (await saveImage(buf, author, { folder: "seed" })).id : null;
      if (media) statements.push({ sql: "insert into post_media (post_id, media_id, position) values (?, ?, 0)", args: [id, media] });
    }
    const fans = [...friends].sort(() => r() - 0.5).slice(0, int(2, 9));
    for (const fan of fans.filter((f) => f !== author))
      statements.push({
        sql: "insert into reactions (post_id, user_id, type, created_at) values (?, ?, ?, ?)",
        args: [id, fan, r() < 0.75 ? "like" : "love", at.getTime() + int(5, 600) * 60_000],
      });
  }
  await batch(statements);
  console.log(`Seeded memories for ${TEST_EMAIL} from ${-FIRST} days ago through ${LAST} days ahead.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
