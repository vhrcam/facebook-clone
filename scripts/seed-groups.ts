import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import type { InStatement } from "@libsql/client";
import { batch, placeholders, run } from "../lib/db";
import { saveImage, UPLOADS } from "../lib/media";
import { DAY, fetchCached, inPool, rng, TEST_EMAIL } from "./seed-utils";

type Seed = { slug: string; name: string; privacy: "public" | "private"; cover: number; size: [number, number]; about: string };

const GROUPS: Seed[] = [
  { slug: "midwestweekendhikers", name: "Midwest Weekend Hikers", privacy: "public", cover: 1043, size: [30, 44], about: "Trail reports, carpools and weekend meetups for hikers of every pace. Pack it in, pack it out." },
  { slug: "nightskywatchers", name: "Night Sky Watchers", privacy: "public", cover: 1022, size: [20, 32], about: "Aurora alerts, meteor showers and backyard telescope tips. Share your shots of the sky, phone pictures welcome." },
  { slug: "budgettraveltips", name: "Budget Travel Tips", privacy: "public", cover: 1015, size: [28, 40], about: "Cheap flights, hostel finds and itineraries that won't drain your savings. Ask anything before you book." },
  { slug: "rescuepupsandtheirpeople", name: "Rescue Pups & Their People", privacy: "public", cover: 1062, size: [22, 34], about: "For people who adopted, fostered or are thinking about it. Brag about your rescue dog here. Every pup gets a welcome." },
  { slug: "downtowncoffeelovers", name: "Downtown Coffee Lovers", privacy: "public", cover: 1060, size: [18, 28], about: "New cafés, home brewing setups and the never-ending pour-over vs. espresso debate." },
  { slug: "indiegamemakers", name: "Indie Game Makers", privacy: "public", cover: 96, size: [12, 20], about: "Share builds, ask for feedback and find playtesters. All engines and skill levels welcome. No spam or paid promos." },
  { slug: "filmphotographycorner", name: "Film Photography Corner", privacy: "public", cover: 91, size: [14, 22], about: "Shooting film in a digital world. Post your scans, ask about cameras and trade lab tips." },
  { slug: "monthlybookclub", name: "Monthly Book Club", privacy: "private", cover: 24, size: [10, 16], about: "One book a month, discussed on the last Sunday. Spoilers stay in the discussion threads, please." },
  { slug: "couchto5ktogether", name: "Couch to 5K Together", privacy: "public", cover: 17, size: [16, 26], about: "Beginner runners keeping each other going, one week at a time. Every finish counts, walking breaks included." },
  { slug: "backyardgardeners", name: "Backyard Gardeners", privacy: "public", cover: 1080, size: [20, 30], about: "Seed starting, harvest photos and help with whatever is eating your tomatoes this year." },
  { slug: "vinylrecordcollectors", name: "Vinyl Record Collectors", privacy: "public", cover: 39, size: [10, 18], about: "Crate-digging finds, turntable setups and what's spinning this week." },
  { slug: "weekendboardgamenight", name: "Weekend Board Game Night", privacy: "private", cover: 42, size: [8, 8], about: "Our weekly game night crew. Vote on next week's game, plan snacks and settle rule arguments here." },
  { slug: "classiccarrestorers", name: "Classic Car Restorers", privacy: "public", cover: 1072, size: [12, 20], about: "Barn finds, rust repair and progress photos from the garage. Parts for sale go in the weekly thread." },
  { slug: "firsttimehomebuyers", name: "First-Time Home Buyers", privacy: "private", cover: 78, size: [14, 24], about: "Questions about mortgages, inspections and closing, answered by people who just went through it." },
  { slug: "catloversunite", name: "Cat Lovers Unite", privacy: "public", cover: 40, size: [24, 36], about: "Cat pictures, vet questions and stories about the weird things our cats do at 3 AM." },
  { slug: "selftaughtpiano", name: "Self-Taught Piano", privacy: "public", cover: 1082, size: [10, 16], about: "Learning piano as an adult? Share practice clips, sheet music finds and small wins. Beginners welcome." },
];

const RILEY_JOINS: Record<string, "admin" | "member"> = {
  weekendboardgamenight: "admin",
  midwestweekendhikers: "member",
  nightskywatchers: "member",
  downtowncoffeelovers: "member",
  indiegamemakers: "member",
};
const RILEY_INVITED = "filmphotographycorner";
const ASKS_TO_JOIN_RILEYS = 1;

async function main() {
  const r = rng(20261203);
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
  const people = (await run("select id from users where id != ? order by id", [riley])).rows.map((u) => u.id as string);
  const friends = new Set(
    (await run("select user_b as id from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1", [riley])).rows.map(
      (f) => f.id as string,
    ),
  );

  const slugs = GROUPS.map((g) => g.slug);
  const old = (await run(`select m.id, m.path from media m join groups g on g.cover_id = m.id where g.slug in (${placeholders(slugs.length)})`, slugs)).rows;
  await run(`delete from groups where slug in (${placeholders(slugs.length)})`, slugs);
  if (old.length) {
    await run(`delete from media where id in (${placeholders(old.length)})`, old.map((m) => m.id as string));
    await Promise.all(old.map((m) => unlink(path.join(UPLOADS, m.path as string)).catch(() => {})));
  }

  const statements: InStatement[] = [];
  const made: { id: string; seed: Seed; admin: string; members: string[]; createdAt: number }[] = [];
  for (const seed of GROUPS) {
    const id = randomUUID();
    const role = RILEY_JOINS[seed.slug];
    const size = int(...seed.size);
    const pool = seed.slug === "weekendboardgamenight" ? shuffle(people.filter((p) => friends.has(p))) : shuffle(people);
    const members = pool.slice(0, size);
    const admin = role === "admin" ? riley : members[0];
    const createdAt = now - int(seed.slug === "weekendboardgamenight" ? 200 : 400, 2200) * DAY;
    made.push({ id, seed, admin, members, createdAt });
    statements.push({
      sql: "insert into groups (id, slug, name, privacy, description, created_by, created_at) values (?, ?, ?, ?, ?, ?, ?)",
      args: [id, seed.slug, seed.name, seed.privacy, seed.about, admin, createdAt],
    });
    const joined = new Set<string>();
    const add = (userId: string, r0: "admin" | "member", at: number) => {
      if (joined.has(userId)) return;
      joined.add(userId);
      statements.push({
        sql: "insert into group_members (group_id, user_id, role, joined_at, visited_at) values (?, ?, ?, ?, ?)",
        args: [id, userId, r0, at, userId === riley ? now - int(1, 72) * 3_600_000 : null],
      });
    };
    add(admin, "admin", createdAt);
    if (role === "member") add(riley, "member", createdAt + Math.floor(r() * (now - createdAt) * 0.8));
    for (const [i, m] of members.entries()) {
      const span = now - createdAt;
      const at = i < 4 ? createdAt + Math.floor(r() * span * 0.9) : now - Math.floor(r() * Math.min(span, 30 * DAY));
      add(m, i === 1 && size > 20 ? "admin" : "member", at);
    }
    if (seed.slug === RILEY_INVITED) {
      const inviter = members.find((m) => friends.has(m)) ?? members[0];
      statements.push(
        { sql: "insert into group_invites (group_id, user_id, inviter_id, created_at) values (?, ?, ?, ?)", args: [id, riley, inviter, now - 5 * 3_600_000] },
        {
          sql: "insert into notifications (id, user_id, actor_id, type, group_id, created_at) values (?, ?, ?, 'group_invite', ?, ?)",
          args: [randomUUID(), riley, inviter, id, now - 5 * 3_600_000],
        },
      );
    }
    if (role === "admin") {
      const askers = people.filter((p) => friends.has(p) && !joined.has(p)).slice(0, ASKS_TO_JOIN_RILEYS);
      for (const asker of askers) {
        const at = now - int(2, 20) * 3_600_000;
        statements.push(
          { sql: "insert into group_requests (group_id, user_id, created_at) values (?, ?, ?)", args: [id, asker, at] },
          {
            sql: "insert into notifications (id, user_id, actor_id, type, group_id, created_at) values (?, ?, ?, 'group_request', ?, ?)",
            args: [randomUUID(), riley, asker, id, at],
          },
        );
      }
    }
  }
  await batch(statements);

  await inPool(made, 4, async ({ id, seed, admin }) => {
    const buf = await fetchCached(`https://picsum.photos/id/${seed.cover}/1640/856`);
    if (!buf) return;
    const media = await saveImage(buf, admin, { folder: "seed", max: 1640 });
    await run("update groups set cover_id = ? where id = ?", [media.id, id]);
  });

  console.log(`Seeded ${GROUPS.length} groups. Riley is in ${Object.keys(RILEY_JOINS).length} of them.`);
}

main();
