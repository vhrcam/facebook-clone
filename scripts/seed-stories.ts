import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import type { InStatement } from "@libsql/client";
import { BACKGROUNDS } from "../components/feed/backgrounds";
import { batch, placeholders, run } from "../lib/db";
import { saveImage, UPLOADS } from "../lib/media";
import { DAY, fetchCached, pick, rng, TEST_EMAIL } from "./seed-utils";

const MIN = 60_000;
const HOUR = 60 * MIN;

const PHOTOS = [26, 57, 73, 85, 114, 144, 178, 215, 240, 251, 353];

const TEXT = [
  "Coffee first, questions later ☕",
  "This song has been stuck in my head all day 🎶",
  "Big news coming soon 👀",
  "Grateful for good friends and good food 🍝",
  "Who's going to the game Saturday? 🏈",
  "Rainy day, cozy blanket, good book 📚",
  "Today's goal: drink more water 💧",
  "Counting down to the weekend ⏳",
];

async function main() {
  const r = rng(24);
  const now = Date.now();
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const shuffle = <T,>(list: T[]) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const riley = (await run("select id from users where email = ?", [TEST_EMAIL])).rows[0].id as string;
  const friends = (await run("select user_b as id from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1", [riley])).rows.map(
    (f) => f.id as string,
  );

  const old = (await run("select m.id, m.path from media m join stories s on s.media_id = m.id where m.path like 'seed/%'")).rows;
  await run(`delete from stories where media_id in (select id from media where path like 'seed/%') or text in (${placeholders(TEXT.length)})`, TEXT);
  if (old.length) {
    await run(`delete from media where id in (${placeholders(old.length)})`, old.map((m) => m.id as string));
    await Promise.all(old.map((m) => unlink(path.join(UPLOADS, m.path as string)).catch(() => {})));
  }

  const photos = shuffle(PHOTOS);
  const texts = shuffle(TEXT);
  const tellers = shuffle(friends.sort()).slice(0, 9);
  const statements: InStatement[] = [];
  for (const [i, author] of tellers.entries()) {
    let at = now - int(5, 18) * HOUR - int(0, 59) * MIN;
    for (let k = 0, n = int(1, 3); k < n; k++, at += int(20, 80) * MIN) {
      const id = randomUUID();
      const photo = r() < 0.6 ? photos.pop() : undefined;
      const buf = photo ? await fetchCached(`https://picsum.photos/id/${photo}/1080/1920`) : null;
      const media = buf ? (await saveImage(buf, author, { folder: "seed" })).id : null;
      const text = media ? null : (texts.pop() ?? pick(r, TEXT));
      statements.push({
        sql: "insert into stories (id, author_id, media_id, text, background, created_at, expires_at) values (?, ?, ?, ?, ?, ?, ?)",
        args: [id, author, media, text, media ? null : pick(r, BACKGROUNDS).key, at, at + DAY],
      });
      if (i >= 6 || (i === 5 && k === 0)) {
        statements.push({ sql: "insert into story_views (story_id, viewer_id, viewed_at) values (?, ?, ?)", args: [id, riley, Math.min(now, at + int(5, 60) * MIN)] });
      }
    }
  }
  await batch(statements);
  console.log(`Seeded stories from ${tellers.length} of Riley's friends. They last 24 hours.`);
}

main();
