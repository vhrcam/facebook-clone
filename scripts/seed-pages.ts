import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import type { InStatement } from "@libsql/client";
import sharp from "sharp";
import { batch, placeholders, run } from "../lib/db";
import { saveImage, UPLOADS } from "../lib/media";
import { DAY, fetchCached, inPool, rng, TEST_EMAIL } from "./seed-utils";

type Seed = {
  slug: string;
  name: string;
  category: string;
  bio: string;
  cover: number;
  logo: [bg: string, fg: string, mark: string];
  followers: [number, number];
  riley?: "own" | "follow" | "invited";
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  hours?: string;
  price?: string;
};

const PAGES: Seed[] = [
  {
    slug: "bluedoorcoffee",
    name: "Blue Door Coffee",
    category: "Coffee shop",
    bio: "Small-batch roasts and slow mornings in the Short North. Pastries baked fresh every day.",
    cover: 1068,
    logo: ["#1d4e89", "#ffffff", "BD"],
    followers: [30, 46],
    riley: "follow",
    address: "214 Elm St, Columbus, OH 43215",
    phone: "(614) 555-0142",
    website: "bluedoorcoffee.example",
    hours: "Mon-Fri 6:30 AM-5 PM, Sat-Sun 8 AM-3 PM",
    price: "$",
  },
  {
    slug: "riversidebikeworks",
    name: "Riverside Bike Works",
    category: "Bicycle shop",
    bio: "Tune-ups, used bikes and a group ride every Saturday at 8 AM. All paces welcome.",
    cover: 76,
    logo: ["#2f6b3a", "#f4e9c9", "RB"],
    followers: [18, 30],
    address: "88 Water St, Worthington, OH 43085",
    phone: "(614) 555-0188",
    hours: "Tue-Sat 10 AM-6 PM",
    price: "$$",
  },
  {
    slug: "pixelpinegames",
    name: "Pixel Pine Games",
    category: "Video game",
    bio: "A tiny studio making cozy games about big forests. Our next game is in playtesting now.",
    cover: 28,
    logo: ["#14532d", "#a7f3d0", "PP"],
    followers: [25, 44],
    riley: "follow",
    email: "hello@pixelpinegames.example",
    website: "pixelpinegames.example",
  },
  {
    slug: "mapleandryebakery",
    name: "Maple & Rye Bakery",
    category: "Bakery",
    bio: "Sourdough, cinnamon rolls and seasonal pies. Custom cake orders need 48 hours' notice.",
    cover: 835,
    logo: ["#7c3f1d", "#fde7c4", "M&R"],
    followers: [22, 40],
    riley: "invited",
    address: "1503 High St, Columbus, OH 43201",
    phone: "(614) 555-0117",
    hours: "Wed-Sun 7 AM-2 PM",
    price: "$$",
  },
  {
    slug: "northsideanimalrescue",
    name: "Northside Animal Rescue",
    category: "Nonprofit organization",
    bio: "Volunteer-run rescue finding homes for dogs and cats since 2014. Adopt, foster or donate.",
    cover: 237,
    logo: ["#b45309", "#ffffff", "NAR"],
    followers: [35, 54],
    riley: "follow",
    address: "40 Kenwood Ave, Columbus, OH 43214",
    phone: "(614) 555-0163",
    email: "adopt@northsiderescue.example",
    website: "northsiderescue.example",
    hours: "Adoption hours Sat-Sun 11 AM-4 PM",
  },
  {
    slug: "thelanternbookshop",
    name: "The Lantern Bookshop",
    category: "Bookstore",
    bio: "New and used books, author nights and the comfiest reading chair in town.",
    cover: 1073,
    logo: ["#3b1f4a", "#f5c26b", "LB"],
    followers: [20, 36],
    riley: "follow",
    address: "17 Main St, Dublin, OH 43017",
    phone: "(614) 555-0131",
    hours: "Daily 10 AM-8 PM",
    price: "$$",
  },
  {
    slug: "summitstrengthgym",
    name: "Summit Strength Gym",
    category: "Gym/Physical fitness center",
    bio: "Open 24/7. Your first class is free, the coaches are friendly and nobody judges.",
    cover: 54,
    logo: ["#111827", "#f97316", "SS"],
    followers: [15, 28],
    address: "920 Polaris Pkwy, Westerville, OH 43082",
    phone: "(614) 555-0199",
    hours: "Open 24 hours",
    price: "$$",
  },
  {
    slug: "sundaystatic",
    name: "Sunday Static",
    category: "Musician/band",
    bio: "Four friends, one garage, too many pedals. New EP out this spring.",
    cover: 35,
    logo: ["#0f172a", "#e879f9", "S/S"],
    followers: [20, 38],
    email: "booking@sundaystatic.example",
  },
  {
    slug: "greenthumbgardencenter",
    name: "Green Thumb Garden Center",
    category: "Local business",
    bio: "Plants, soil and honest advice from people who actually garden.",
    cover: 106,
    logo: ["#3f6212", "#ecfccb", "GT"],
    followers: [16, 30],
    address: "3100 Dayton Rd, Springfield, OH 45506",
    phone: "(937) 555-0108",
    hours: "Daily 9 AM-6 PM",
    price: "$$",
  },
  {
    slug: "tacowagon34",
    name: "Taco Wagon 34",
    category: "Food truck",
    bio: "Street tacos, horchata and the spiciest salsa verde on wheels. Follow for today's spot.",
    cover: 292,
    logo: ["#dc2626", "#fde047", "34"],
    followers: [28, 48],
    riley: "follow",
    phone: "(614) 555-0134",
    hours: "Tue-Sat 11 AM-8 PM",
    price: "$",
  },
  {
    slug: "dailybloomnews",
    name: "Daily Bloom News",
    category: "News & media website",
    bio: "Good news from around central Ohio, every morning.",
    cover: 82,
    logo: ["#be185d", "#ffffff", "DB"],
    followers: [40, 58],
    riley: "follow",
    website: "dailybloom.example",
  },
  {
    slug: "rileycarterphotography",
    name: "Riley Carter Photography",
    category: "Photographer",
    bio: "Portraits, events and the occasional sunset. Booking spring sessions now.",
    cover: 14,
    logo: ["#0e7490", "#ffffff", "RC"],
    followers: [14, 20],
    riley: "own",
    email: "riley@rileycarter.example",
    hours: "By appointment",
  },
];

const logo = ([bg, fg, mark]: Seed["logo"]) => {
  const size = mark.length > 2 ? 118 : 156;
  return sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="${bg}"/>` +
        `<circle cx="200" cy="200" r="148" fill="none" stroke="${fg}" stroke-width="9" opacity="0.45"/>` +
        `<text x="200" y="${200 + size * 0.36}" text-anchor="middle" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-weight="700" font-size="${size}" fill="${fg}">${mark.replace("&", "&amp;")}</text></svg>`,
    ),
  )
    .png()
    .toBuffer();
};

async function main() {
  const r = rng(20261207);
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

  const slugs = PAGES.map((p) => p.slug);
  const old = (
    await run(
      `select m.id, m.path from media m join pages pg on pg.avatar_id = m.id or pg.cover_id = m.id where pg.slug in (${placeholders(slugs.length)})`,
      slugs,
    )
  ).rows;
  await run(`delete from pages where slug in (${placeholders(slugs.length)})`, slugs);
  if (old.length) {
    await run(`delete from media where id in (${placeholders(old.length)})`, old.map((m) => m.id as string));
    await Promise.all(old.map((m) => unlink(path.join(UPLOADS, m.path as string)).catch(() => {})));
  }

  const statements: InStatement[] = [];
  const made: { id: string; seed: Seed; owner: string }[] = [];
  let follows = 0;
  for (const seed of PAGES) {
    const id = randomUUID();
    const owner = seed.riley === "own" ? riley : people[int(0, people.length - 1)];
    const createdAt = seed.riley === "own" ? now - 60 * DAY : now - int(200, 2000) * DAY;
    made.push({ id, seed, owner });
    statements.push({
      sql: `insert into pages (id, slug, name, category, bio, owner_id, website, phone, email, address, hours, price, created_at)
            values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [id, seed.slug, seed.name, seed.category, seed.bio, owner, seed.website ?? null, seed.phone ?? null, seed.email ?? null, seed.address ?? null, seed.hours ?? null, seed.price ?? null, createdAt],
    });
    const follow = (userId: string, at: number) => {
      statements.push({ sql: "insert or ignore into page_follows (page_id, user_id, created_at) values (?, ?, ?)", args: [id, userId, at] });
      follows++;
    };
    follow(owner, createdAt);
    const pool = seed.riley === "own" ? [...shuffle(people.filter((p) => friends.has(p))).slice(0, 8), ...shuffle(people.filter((p) => !friends.has(p)))] : shuffle(people);
    const fans = pool.filter((p) => p !== owner).slice(0, int(...seed.followers));
    for (const [i, fan] of fans.entries()) {
      const at = seed.riley === "own" && i < 3 ? now - (i * 7 + int(1, 5)) * 3_600_000 : createdAt + Math.floor(r() * (now - createdAt) * 0.95);
      follow(fan, at);
      if (seed.riley === "own" && i < 3) {
        statements.push({
          sql: "insert into notifications (id, user_id, actor_id, type, page_id, created_at) values (?, ?, ?, 'page_follow', ?, ?)",
          args: [randomUUID(), riley, fan, id, at],
        });
      }
    }
    if (seed.riley === "follow") follow(riley, now - int(10, 300) * DAY);
    if (seed.riley === "invited") {
      const inviter = fans.find((f) => friends.has(f)) ?? fans[0];
      const at = now - 3 * 3_600_000;
      statements.push(
        { sql: "insert into page_invites (page_id, user_id, inviter_id, created_at) values (?, ?, ?, ?)", args: [id, riley, inviter, at] },
        { sql: "insert into notifications (id, user_id, actor_id, type, page_id, created_at) values (?, ?, ?, 'page_invite', ?, ?)", args: [randomUUID(), riley, inviter, id, at] },
      );
    }
  }
  await batch(statements);

  await inPool(made, 4, async ({ id, seed, owner }) => {
    const avatar = await saveImage(await logo(seed.logo), owner, { folder: "seed", max: 400 });
    const buf = await fetchCached(`https://picsum.photos/id/${seed.cover}/1640/856`);
    const cover = buf ? await saveImage(buf, owner, { folder: "seed", max: 1640 }) : null;
    await run("update pages set avatar_id = ?, cover_id = ? where id = ?", [avatar.id, cover?.id ?? null, id]);
  });

  console.log(`Seeded ${PAGES.length} Pages with ${follows} follows. Riley owns 1, follows ${PAGES.filter((p) => p.riley === "follow").length} and has 1 invite.`);
}

main();
