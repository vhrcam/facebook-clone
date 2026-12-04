import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import type { InStatement } from "@libsql/client";
import { batch, placeholders, run } from "../lib/db";
import { saveImage, UPLOADS } from "../lib/media";
import { fetchCached, rng, TEST_EMAIL } from "./seed-utils";

type Seed = {
  name: string;
  days: number;
  hour: number;
  hours: number;
  privacy: "public" | "friends" | "private";
  cover: number;
  location: string;
  about: string;
  riley?: "host" | "going" | "interested" | "invited";
  crowd: [number, number];
};

const EVENTS: Seed[] = [
  { name: "Holiday Night Market", days: 8, hour: 17, hours: 5, privacy: "public", cover: 195, location: "Riverside Plaza, Columbus, OH", about: "Local makers, food trucks and hot cider under the lights. Free entry, bring the whole family and your shopping list.", riley: "interested", crowd: [20, 40] },
  { name: "Live Music at The Copper Pot", days: 2, hour: 20, hours: 3, privacy: "public", cover: 158, location: "The Copper Pot, Columbus, OH", about: "Three local bands, one night. No cover before 9 PM. Kitchen stays open late.", riley: "going", crowd: [15, 30] },
  { name: "Saturday Photo Walk", days: 9, hour: 10, hours: 2, privacy: "public", cover: 250, location: "German Village, Columbus, OH", about: "Bring any camera, phone cameras included. We'll walk the brick streets for about two hours and grab coffee after.", riley: "invited", crowd: [8, 16] },
  { name: "Stargazing at the Dark Sky Park", days: 13, hour: 21, hours: 3, privacy: "public", cover: 1022, location: "Dark Sky Park, Ohio", about: "Telescopes provided by the astronomy club. Dress warm and bring a red flashlight if you have one.", riley: "interested", crowd: [12, 28] },
  { name: "Winter 5K Fun Run", days: 16, hour: 9, hours: 2, privacy: "public", cover: 17, location: "Scioto Trail, Columbus, OH", about: "Holiday costumes encouraged. All paces welcome, walkers too. Hot chocolate at the finish line.", riley: "going", crowd: [20, 40] },
  { name: "Classic Car Show & Swap Meet", days: 23, hour: 11, hours: 5, privacy: "public", cover: 133, location: "County Fairgrounds, Dayton, OH", about: "Show your ride or just come look. Parts swap in the north lot. Food vendors all day.", crowd: [10, 30] },
  { name: "Board Game Night at Riley's", days: 3, hour: 19, hours: 4, privacy: "friends", cover: 42, location: "Riley's place, Columbus, OH", about: "Bring a game and a snack. We'll start with Catan and see where the night goes.", riley: "host", crowd: [6, 10] },
  { name: "Record Swap Meetup", days: 5, hour: 13, hours: 3, privacy: "public", cover: 39, location: "Spin Street Records, Columbus, OH", about: "Bring crates to trade or sell. Turntable set up for test listens.", crowd: [8, 18] },
  { name: "Indoor Plant Swap", days: 11, hour: 14, hours: 2, privacy: "public", cover: 248, location: "Community Center, Westerville, OH", about: "Bring cuttings, pots or plants you're ready to rehome. Take home something new.", crowd: [10, 24] },
  { name: "Coffee Tasting Workshop", days: 6, hour: 10, hours: 2, privacy: "public", cover: 1060, location: "Maple Street Coffee, Columbus, OH", about: "Taste four single-origin coffees side by side and learn what makes each one different. Seats are limited.", crowd: [8, 14] },
  { name: "Winter Piano Showcase", days: 20, hour: 18, hours: 2, privacy: "public", cover: 1082, location: "Northfield Elementary Auditorium, Columbus, OH", about: "Adult beginners and lifelong players share one piece each. Cookies at intermission.", crowd: [10, 20] },
  { name: "New Year's Eve Party", days: 27, hour: 21, hours: 5, privacy: "private", cover: 1067, location: "Downtown Columbus, OH", about: "Ring in the new year with us! Dress up, bring a dish if you can. Countdown on the roof.", riley: "invited", crowd: [10, 20] },
  { name: "Sunday Group Bike Ride", days: 4, hour: 9, hours: 3, privacy: "public", cover: 76, location: "Olentangy Trail, Columbus, OH", about: "About 20 miles at a relaxed pace. Helmets required. We stop for breakfast halfway.", crowd: [8, 16] },
  { name: "Fall Harvest Festival", days: -40, hour: 11, hours: 6, privacy: "public", cover: 1080, location: "Hartley Farm, Hilliard, OH", about: "Hayrides, apple cider and a pumpkin patch. Thanks to everyone who came out!", riley: "going", crowd: [20, 40] },
  { name: "Friendsgiving Potluck", days: -8, hour: 16, hours: 5, privacy: "friends", cover: 292, location: "Dana's house, Columbus, OH", about: "Bring a dish to share. Turkey is covered!", riley: "going", crowd: [8, 14] },
  { name: "Trivia Night", days: -15, hour: 19, hours: 3, privacy: "friends", cover: 225, location: "The Copper Pot, Columbus, OH", about: "Teams of up to six. Winner picks next month's theme.", crowd: [8, 14] },
];

async function main() {
  const r = rng(20261204);
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const shuffle = <T,>(list: T[]) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const now = Date.now();
  const riley = (await run("select id from users where email = ?", [TEST_EMAIL])).rows[0].id as string;
  const people = (await run("select id from users where id != ? order by id", [riley])).rows.map((u) => u.id as string);
  const friends = (await run("select user_b as id from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1 order by id", [riley])).rows.map(
    (f) => f.id as string,
  );

  const names = EVENTS.map((e) => e.name);
  const old = (await run(`select m.id, m.path from media m join events e on e.cover_id = m.id where e.name in (${placeholders(names.length)})`, names)).rows;
  await run(`delete from events where name in (${placeholders(names.length)})`, names);
  if (old.length) {
    await run(`delete from media where id in (${placeholders(old.length)})`, old.map((m) => m.id as string));
    await Promise.all(old.map((m) => unlink(path.join(UPLOADS, m.path as string)).catch(() => {})));
  }

  const statements: InStatement[] = [];
  for (const e of EVENTS) {
    const id = randomUUID();
    const start = new Date();
    start.setDate(start.getDate() + e.days);
    start.setHours(e.hour, 0, 0, 0);
    const startsAt = start.getTime();
    const pool = e.privacy === "public" ? people : friends;
    const host = e.riley === "host" ? riley : pool[int(0, pool.length - 1)];
    const buf = await fetchCached(`https://picsum.photos/id/${e.cover}/1200/628`);
    const cover = buf ? (await saveImage(buf, host, { folder: "seed", max: 1200 })).id : null;
    const createdAt = Math.min(now - 3_600_000, startsAt - int(7, 30) * 86_400_000);
    statements.push(
      {
        sql: "insert into events (id, host_id, name, description, location, starts_at, ends_at, privacy, cover_id, created_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        args: [id, host, e.name, e.about, e.location, startsAt, startsAt + e.hours * 3_600_000, e.privacy, cover, createdAt],
      },
      { sql: "insert into event_responses (event_id, user_id, status, responded_at) values (?, ?, 'going', ?)", args: [id, host, createdAt] },
    );
    const guests = shuffle(pool.filter((p) => p !== host)).slice(0, int(...e.crowd));
    for (const g of guests) {
      statements.push({
        sql: "insert or ignore into event_responses (event_id, user_id, status, responded_at) values (?, ?, ?, ?)",
        args: [id, g, r() < 0.4 ? "going" : "interested", createdAt + Math.floor(r() * (Math.min(now, startsAt) - createdAt))],
      });
    }
    if (e.riley === "going" || e.riley === "interested") {
      statements.push({ sql: "insert or replace into event_responses (event_id, user_id, status, responded_at) values (?, ?, ?, ?)", args: [id, riley, e.riley, createdAt + 3_600_000] });
    }
    if (e.riley === "invited") {
      const inviter = host === riley ? friends[0] : friends.includes(host) ? host : (guests.find((g) => friends.includes(g)) ?? friends[0]);
      const at = now - int(2, 30) * 3_600_000;
      statements.push(
        { sql: "delete from event_responses where event_id = ? and user_id = ?", args: [id, riley] },
        { sql: "insert into event_invites (event_id, user_id, inviter_id, created_at) values (?, ?, ?, ?)", args: [id, riley, inviter, at] },
        { sql: "insert into notifications (id, user_id, actor_id, type, event_id, created_at) values (?, ?, ?, 'event_invite', ?, ?)", args: [randomUUID(), riley, inviter, id, at] },
      );
    }
  }
  await batch(statements);
  console.log(`Seeded ${EVENTS.length} events. Riley hosts 1, is going to ${EVENTS.filter((e) => e.riley === "going").length} and invited to ${EVENTS.filter((e) => e.riley === "invited").length}.`);
}

main();
