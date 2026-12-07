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

type SeedPost = { text: string; photo?: number };

const POSTS: Record<string, SeedPost[]> = {
  bluedoorcoffee: [
    { text: "New single-origin on the bar this week: a washed Ethiopian with notes of peach and black tea. Ask for it as a pour-over ☕", photo: 63 },
    { text: "We're closing at noon on Thursday for a staff training day. Back to regular hours Friday at 6:30!" },
    { text: "Pumpkin bread is back. That's the post 🎃" },
    { text: "Huge thanks to everyone who came out for latte art night. Congrats to Maya for taking home the golden pitcher!" },
  ],
  riversidebikeworks: [
    { text: "Saturday group ride leaves at 8 sharp from the shop. 18 miles, no-drop pace, coffee stop at the halfway point.", photo: 16 },
    { text: "Winter tune-up special: $49 through the end of the month. Drop your bike off and we'll have it back in two days." },
    { text: "Just in: a batch of used commuter bikes, all checked over and ready to ride. Come take one for a spin." },
    { text: "Views from Sunday's long loop along the river 🚴", photo: 10 },
  ],
  pixelpinegames: [
    { text: "Playtest build 0.4 is out to our testers! Thank you for every bug report, even the one about the frog that walks through walls 🐸" },
    { text: "Some of the places that inspired the forest in our next game 🌲", photo: 19 },
    { text: "Devlog: we rewrote the lantern lighting this week and the night levels finally feel cozy instead of spooky.", photo: 33 },
    { text: "We're a team of three, so every share helps more than you know. Thank you for following along!" },
  ],
  mapleandryebakery: [
    { text: "Raspberry almond tarts are in the case this weekend only 🍓", photo: 429 },
    { text: "Holiday pie orders open Monday: apple, pecan and our maple pumpkin. Pickup December 23 and 24." },
    { text: "Sourdough sold out by 10 today. Thank you! We'll bake a few extra loaves tomorrow." },
    { text: "Strawberry yogurt parfaits are new on the breakfast menu.", photo: 493 },
  ],
  northsideanimalrescue: [
    { text: "Meet Biscuit and Waffles! These bonded brothers are looking for a home together. They love naps and long sniffs on walks.", photo: 169 },
    { text: "Our foster team needs you! We're short on homes for big dogs this month. Fostering costs you nothing; we cover food and vet bills." },
    { text: "Adoption day this Saturday, 11 to 4 at the shelter. 14 dogs and 9 cats are hoping to meet you ❤️", photo: 1025 },
    { text: "Luna went home today after 212 days with us. Happy tears all around.", photo: 659 },
  ],
  thelanternbookshop: [
    { text: "Author night next Thursday at 7: a local debut novelist reads from her new mystery. Free, and there will be cookies." },
    { text: "The staff picks shelf just got a refresh. Lots of cozy winter reads on it right now 📚", photo: 24 },
    { text: "Used book buyback is open Tuesdays and Saturdays. Bring up to two bags and we'll make you an offer." },
  ],
  summitstrengthgym: [
    { text: "New Year challenge sign-ups are open: 6 weeks, 3 classes a week, all levels welcome. Your first class is always free." },
    { text: "Saturday's sunrise hike crew 🌄 Strength training doesn't only happen inside the gym.", photo: 27 },
    { text: "Holiday hours: we're open 24/7 as always, but classes pause December 24-26." },
  ],
  sundaystatic: [
    { text: "The EP is mixed! Four songs, way too many guitar pedals. Release date coming soon 🎸" },
    { text: "Cover art first look 👀", photo: 1069 },
    { text: "Playing the back room at the brewery on 3rd this Friday at 9. Free show, bring earplugs." },
  ],
  greenthumbgardencenter: [
    { text: "Winter is a great time to plan next year's garden. Seed catalogs are in, and our staff is happy to help you sketch a plan." },
    { text: "Holiday greenery is here: wreaths, garland and live trees in pots you can plant in the spring.", photo: 25 },
    { text: "Houseplant tip: most plants want less water in winter. Check the soil an inch down before you water." },
  ],
  tacowagon34: [
    { text: "Today we're parked outside the brewery on 3rd from 4 to 9. Al pastor is back! 🌮" },
    { text: "Taco Tuesday deal: 3 tacos and a horchata for $10, all day." },
    { text: "New side dish: chili-lime chopped salad 🥗", photo: 488 },
  ],
  dailybloomnews: [
    { text: "Meet Clover, the newest resident of a family farm north of town. Visitors are welcome on Saturday mornings 🐮", photo: 200 },
    { text: "Volunteers planted 300 trees along the river trail this weekend. That's a lot of shade for next summer 🌳" },
    { text: "The old lighthouse on the lake is getting a fresh coat of paint and opens for tours in the spring.", photo: 870 },
    { text: "Spotted: a pelican visiting the reservoir, a long way from home. Local birders are thrilled.", photo: 244 },
  ],
  rileycarterphotography: [
    { text: "Booking spring portrait sessions now! Golden hour slots go fast, so send me a message if you want one.", photo: 65 },
    { text: "A few favorites from last week's trip to the coast 🌊", photo: 13 },
    { text: "Prints are now available in 8x10 and 11x14. Every order ships in a recycled tube.", photo: 15 },
  ],
};

const COMMENTS = [
  "Love this! ❤️",
  "Can't wait!",
  "See you Saturday!",
  "This is great news",
  "Saving this for later",
  "Wow 😍",
  "Count me in!",
  "So good",
  "Thank you for sharing!",
  "Beautiful!",
  "Adding this to my weekend plans",
  "Is this still going on next week?",
  "Best in town, no question",
];

const REACTIONS: [string, number][] = [["like", 12], ["love", 7], ["care", 1], ["haha", 1], ["wow", 2]];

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
      `select m.id, m.path from media m join pages pg on pg.avatar_id = m.id or pg.cover_id = m.id where pg.slug in (${placeholders(slugs.length)})
       union select m.id, m.path from media m join post_media pm on pm.media_id = m.id join posts p on p.id = pm.post_id
       join pages pg on pg.id = p.page_id where pg.slug in (${placeholders(slugs.length)})`,
      [...slugs, ...slugs],
    )
  ).rows;
  await run(`delete from pages where slug in (${placeholders(slugs.length)})`, slugs);
  if (old.length) {
    await run(`delete from media where id in (${placeholders(old.length)})`, old.map((m) => m.id as string));
    await Promise.all(old.map((m) => unlink(path.join(UPLOADS, m.path as string)).catch(() => {})));
  }

  const statements: InStatement[] = [];
  const made: { id: string; seed: Seed; owner: string; createdAt: number; crowd: string[] }[] = [];
  let follows = 0;
  for (const seed of PAGES) {
    const id = randomUUID();
    const owner = seed.riley === "own" ? riley : people[int(0, people.length - 1)];
    const createdAt = seed.riley === "own" ? now - 60 * DAY : now - int(200, 2000) * DAY;
    const entry = { id, seed, owner, createdAt, crowd: [] as string[] };
    made.push(entry);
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
    entry.crowd.push(...fans);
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
    if (seed.riley === "follow") {
      follow(riley, now - int(10, 300) * DAY);
      entry.crowd.push(riley);
    }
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

  const weighted = (list: [string, number][]) => {
    let roll = r() * list.reduce((n, [, w]) => n + w, 0);
    for (const [value, w] of list) if ((roll -= w) < 0) return value;
    return list[0][0];
  };
  let postCount = 0;
  for (const { id, seed, owner, createdAt, crowd } of made) {
    let at = now - int(2, 30) * 3_600_000;
    const writes: InStatement[] = [];
    for (const post of POSTS[seed.slug] ?? []) {
      const postId = randomUUID();
      const when = Math.max(createdAt + DAY, at);
      const buf = post.photo ? await fetchCached(`https://picsum.photos/id/${post.photo}/1200/900`) : null;
      const media = buf ? await saveImage(buf, owner, { folder: "seed", max: 1200 }) : null;
      writes.push({
        sql: "insert into posts (id, author_id, kind, text, audience, page_id, created_at) values (?, ?, 'status', ?, 'public', ?, ?)",
        args: [postId, owner, post.text, id, when],
      });
      if (media) writes.push({ sql: "insert into post_media (post_id, media_id, position) values (?, ?, 0)", args: [postId, media.id] });
      for (const fan of shuffle(crowd).slice(0, int(2, Math.min(18, crowd.length)))) {
        writes.push({
          sql: "insert into reactions (post_id, user_id, type, created_at) values (?, ?, ?, ?)",
          args: [postId, fan, weighted(REACTIONS), when + Math.floor(r() * (now - when))],
        });
      }
      const talkers = shuffle(crowd).slice(0, int(0, 3));
      for (const [i, talker] of talkers.entries()) {
        writes.push({
          sql: "insert into comments (id, post_id, author_id, text, created_at) values (?, ?, ?, ?, ?)",
          args: [randomUUID(), postId, talker, COMMENTS[int(0, COMMENTS.length - 1)], when + Math.floor(((i + r()) / talkers.length) * (now - when))],
        });
      }
      postCount++;
      at -= int(18, 140) * 3_600_000;
    }
    await batch(writes);
  }

  console.log(`Seeded ${PAGES.length} Pages with ${follows} follows and ${postCount} posts. Riley owns 1, follows ${PAGES.filter((p) => p.riley === "follow").length} and has 1 invite.`);
}

main();
