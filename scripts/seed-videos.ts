import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import type { InStatement } from "@libsql/client";
import { batch, placeholders, run } from "../lib/db";
import { saveVideo, UPLOADS } from "../lib/media";
import { fetchCached, inPool, rng, TEST_EMAIL } from "./seed-utils";

const exec = promisify(execFile);
const FFMPEG = process.env.FFMPEG_PATH ?? "ffmpeg";
const WORK = path.join(UPLOADS, ".cache", "video-work");

type Clip = { photo: number; text: string; reel?: boolean; move: "in" | "out" | "left" | "right"; riley?: boolean };

const CLIPS: Clip[] = [
  { photo: 1039, move: "in", text: "Waterfall hike this morning. The sound was unreal 💦" },
  { photo: 1015, move: "right", text: "Took the long way around the fjord. Worth every minute." },
  { photo: 1053, move: "out", text: "Could watch these waves all day 🌊" },
  { photo: 1022, move: "in", text: "Northern lights from last night! Stayed up until 2 AM for this one." },
  { photo: 1067, move: "left", text: "Sunset over the city from the 30th floor.", riley: true },
  { photo: 158, move: "in", text: "Front row at the show last night 🎶" },
  { photo: 1043, move: "right", text: "Valley views on day two of the trip." },
  { photo: 1036, move: "out", text: "Fresh snow at camp this morning ❄️" },
  { photo: 1060, move: "in", text: "Pulling shots at the café before open. Latte art practice continues ☕" },
  { photo: 1084, move: "left", text: "The walruses at the aquarium were having a lazy day 😂" },
  { photo: 1069, move: "in", text: "The jellyfish room is the most relaxing place on earth." },
  { photo: 1029, move: "right", text: "Morning walk through the park before work." },
  { photo: 1074, move: "in", reel: true, text: "She looked right at me 🦁" },
  { photo: 1025, move: "out", reel: true, text: "Monday mood 😴🐶" },
  { photo: 1080, move: "in", reel: true, text: "Picking season is back 🍓" },
  { photo: 17, move: "in", reel: true, text: "Week 6 of couch to 5K. No walking breaks today!" },
  { photo: 1050, move: "left", reel: true, text: "Coast drive, windows down 🌅" },
  { photo: 1031, move: "out", reel: true, text: "Looking up downtown" },
  { photo: 1044, move: "right", reel: true, text: "River sounds = instant calm" },
  { photo: 1018, move: "in", reel: true, text: "Golden hour on the hills ✨" },
];

const COMMENTS = ["Wow 😍", "This is beautiful", "Where is this??", "Need to go here", "So peaceful", "Love this!", "🔥🔥🔥", "Adding this to my list", "Amazing shot", "Haha love it"];
const REACTIONS: [string, number][] = [["like", 10], ["love", 7], ["wow", 3], ["haha", 2], ["care", 1]];

function motion(move: Clip["move"], frames: number) {
  const center = "x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'";
  if (move === "in") return `zoompan=z='min(1+0.18*on/${frames},1.18)':${center}`;
  if (move === "out") return `zoompan=z='1.18-0.18*on/${frames}':${center}`;
  const x = move === "right" ? `(iw-iw/zoom)*on/${frames}` : `(iw-iw/zoom)*(1-on/${frames})`;
  return `zoompan=z='1.15':x='${x}':y='ih/2-(ih/zoom/2)'`;
}

async function render(clip: Clip) {
  const [w, h] = clip.reel ? [720, 1280] : [1280, 720];
  const image = await fetchCached(`https://picsum.photos/id/${clip.photo}/${w * 2}/${h * 2}`);
  if (!image) return null;
  const name = `${clip.photo}-${clip.reel ? "reel" : "wide"}`;
  const input = path.join(WORK, `${name}.jpg`);
  const output = path.join(WORK, `${name}.mp4`);
  await writeFile(input, image);
  const seconds = clip.reel ? 10 : 9;
  const frames = seconds * 30;
  await exec(FFMPEG, [
    "-v", "error", "-y", "-loop", "1", "-i", input,
    "-vf", `${motion(clip.move, frames)}:d=${frames}:s=${w}x${h}:fps=30,format=yuv420p`,
    "-t", String(seconds), "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-movflags", "+faststart", output,
  ]);
  const buffer = await readFile(output);
  await Promise.all([unlink(input), unlink(output)].map((p) => p.catch(() => {})));
  return buffer;
}

async function main() {
  const r = rng(20261205);
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const weighted = (list: [string, number][]) => {
    let roll = r() * list.reduce((n, [, w]) => n + w, 0);
    for (const [value, w] of list) if ((roll -= w) < 0) return value;
    return list[0][0];
  };
  const now = Date.now();
  const riley = (await run("select id from users where email = ?", [TEST_EMAIL])).rows[0].id as string;
  const people = (await run("select id from users where id != ? order by id", [riley])).rows.map((u) => u.id as string);
  const friends = (await run("select user_b as id from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1 order by id", [riley])).rows.map(
    (f) => f.id as string,
  );

  const texts = CLIPS.map((c) => c.text);
  const old = (
    await run(
      `select m.id, m.path, m.poster_id from media m join post_media pm on pm.media_id = m.id join posts p on p.id = pm.post_id
       where p.text in (${placeholders(texts.length)})`,
      texts,
    )
  ).rows;
  await run(`delete from posts where text in (${placeholders(texts.length)})`, texts);
  const posters = old.map((m) => m.poster_id as string | null).filter((id): id is string => !!id);
  const stale = posters.length ? (await run(`select id, path from media where id in (${placeholders(posters.length)})`, posters)).rows : [];
  const gone = [...old, ...stale];
  if (gone.length) {
    await run(`delete from media where id in (${placeholders(gone.length)})`, gone.map((m) => m.id as string));
    await Promise.all(gone.map((m) => unlink(path.join(UPLOADS, m.path as string)).catch(() => {})));
  }

  await mkdir(WORK, { recursive: true });
  const made: { clip: Clip; author: string; mediaId: string; at: number }[] = [];
  await inPool(
    CLIPS.map((clip, i) => ({ clip, i })),
    3,
    async ({ clip, i }) => {
      const buffer = await render(clip);
      if (!buffer) return;
      const author = clip.riley ? riley : i % 3 === 0 ? friends[int(0, friends.length - 1)] : people[int(0, people.length - 1)];
      const media = await saveVideo(buffer, author, { folder: "seed" });
      made.push({ clip, author, mediaId: media.id, at: now - int(1, 6 * 24) * 3_600_000 - i * 60_000 });
    },
  );

  const statements: InStatement[] = [];
  for (const { clip, author, mediaId, at } of made) {
    const id = randomUUID();
    statements.push(
      {
        sql: "insert into posts (id, author_id, kind, text, audience, created_at) values (?, ?, ?, ?, 'public', ?)",
        args: [id, author, clip.reel ? "reel" : "status", clip.text, at],
      },
      { sql: "insert into post_media (post_id, media_id, position) values (?, ?, 0)", args: [id, mediaId] },
    );
    const crowd = [...people, riley].filter((p) => p !== author);
    for (let k = crowd.length - 1; k > 0; k--) {
      const j = Math.floor(r() * (k + 1));
      [crowd[k], crowd[j]] = [crowd[j], crowd[k]];
    }
    for (const fan of crowd.slice(0, int(3, 30))) {
      statements.push({ sql: "insert into reactions (post_id, user_id, type, created_at) values (?, ?, ?, ?)", args: [id, fan, weighted(REACTIONS), at + Math.floor(r() * (now - at))] });
    }
    const talkers = crowd.slice(30, 30 + int(0, 4));
    talkers.forEach((talker, k) =>
      statements.push({
        sql: "insert into comments (id, post_id, author_id, text, created_at) values (?, ?, ?, ?, ?)",
        args: [randomUUID(), id, talker, COMMENTS[int(0, COMMENTS.length - 1)], at + Math.floor(((k + r()) / talkers.length) * (now - at))],
      }),
    );
  }
  await batch(statements);
  console.log(`Seeded ${made.filter((m) => !m.clip.reel).length} videos and ${made.filter((m) => m.clip.reel).length} reels.`);
}

main();
