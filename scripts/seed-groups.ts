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

type SeedPost = { text: string; photo?: number; riley?: boolean };

const POSTS: Record<string, SeedPost[]> = {
  midwestweekendhikers: [
    { text: "Trail report: the north loop is muddy past the second bridge but totally doable. Waterfall was roaring after all the rain 💦", photo: 1039 },
    { text: "Carpool for Saturday's sunrise hike is full! If you still want to come, we're meeting at the trailhead lot at 6:15. Bring layers, it'll be cold at the top." },
    { text: "Made it to the summit before the clouds rolled in. Worth every switchback.", photo: 29 },
    { text: "Beginner question: what's everyone's go-to rain jacket that doesn't cost a fortune? Mine soaked through in about 20 minutes last weekend 😅" },
    { text: "Found this little spot by the river on the way down. Lunch with a view 🥪", photo: 1044 },
    { text: "Reminder that the state park lot fills up by 9 on weekends now. Get there early or plan on the overflow lot and an extra mile." },
  ],
  nightskywatchers: [
    { text: "Left the camera running for two hours last night and got these star trails. First time trying this!", photo: 1042 },
    { text: "Geminids peak this week! Best viewing is after midnight, away from city lights. Anyone heading out to the dark sky park?" },
    { text: "Saturn through my little 4-inch scope tonight. You can actually see the rings with your own eyes and it never gets old 🪐" },
    { text: "Aurora alert for tonight! Kp index is forecast at 6. Look north after 10 PM and give your phone camera a few seconds of exposure.", photo: 1022 },
    { text: "Does anyone have a good app for figuring out which bright 'star' is actually a planet? My kids keep asking and I keep guessing." },
  ],
  budgettraveltips: [
    { text: "Flew round trip for $212 by flying on a Tuesday and using the airline's own site after comparing. Set price alerts, people!" },
    { text: "Spent five days here for less than a weekend at home would have cost. Stayed in a guesthouse up the hill and ate where the locals did.", photo: 49 },
    { text: "Packing tip: roll your clothes, put shoes in shower caps, and bring an empty water bottle through security. Small things add up." },
    { text: "Has anyone used a rail pass in Europe recently? Trying to figure out if it's actually cheaper than booking each leg." },
    { text: "Free walking tours are the best way to learn a new city. Just tip your guide what you think it was worth 🙌", photo: 57 },
  ],
  rescuepupsandtheirpeople: [
    { text: "One year ago today we brought this goofball home from the shelter. He was so scared he wouldn't leave his crate. Now he steals the whole bed 🐶❤️", photo: 1025 },
    { text: "Our foster finally got adopted this weekend! Happy tears all around. On to the next one." },
    { text: "Any tips for a rescue who's scared of the vacuum? We've tried treats and keeping it in the room while it's off." },
    { text: "Adoption event at the pet store on Main this Saturday, 10 to 2. Twelve dogs looking for homes. Come say hi even if you're just looking!" },
  ],
  downtowncoffeelovers: [
    { text: "The new café on 5th does a honey cinnamon latte that I can't stop thinking about ☕", photo: 63 },
    { text: "Pour-over or espresso, go. I'll start: pour-over on weekends, espresso when I'm late for work." },
    { text: "Finally upgraded my grinder and wow, it really does make a difference. Should have done this years ago.", photo: 30 },
    { text: "Where's a quiet spot downtown with good wifi and outlets? Need somewhere to work a couple mornings a week." },
    { text: "Cold brew season might be over, but I'm not ready to let it go 🧊" },
  ],
  indiegamemakers: [
    { text: "Six months of evenings and weekends and my little platformer finally has a demo. Looking for playtesters! Comment and I'll send you a link 🎮", photo: 96 },
    { text: "Hot take: finish a tiny game before you start your dream game. My first three projects never shipped because they were way too big." },
    { text: "New desk setup for the jam this weekend. Theme drops Friday at 7. Who's in?", photo: 60 },
    { text: "What do you all use for pixel art? I've been on the free tools for a while and wondering if the paid ones are worth it." },
    { text: "Shipped my first update since launch and the reviews went from mixed to mostly positive. Listening to players really works." },
  ],
  filmphotographycorner: [
    { text: "First roll through my grandpa's old rangefinder. A few were light leaked but I love how these came out.", photo: 1047 },
    { text: "Which lab are you all using these days? Mine went from 1 week to almost 4 for development." },
    { text: "Black and white from a foggy morning at the pier. Pushed it a stop and I'm happy with the grain.", photo: 1052 },
    { text: "PSA: check the light seals on any camera you buy secondhand. Learned that the hard way 😩" },
  ],
  monthlybookclub: [
    { text: "December's pick is in! We're reading the mystery that won the vote last meeting. Discussion is the last Sunday at 2.", photo: 1073 },
    { text: "Halfway through and I already have theories. No spoilers but chapter 12, WOW." },
    { text: "Can we do something lighter in January? My brain needs a cozy read after the holidays 📚" },
  ],
  couchto5ktogether: [
    { text: "Week 5, day 3 done!! That 20 minute run without stopping felt impossible a month ago 🏃‍♀️", photo: 17 },
    { text: "Shin splints already in week 2. Is that normal? Should I repeat the week or push through?" },
    { text: "Ran my first 5K this morning. I was near the back the whole time and I didn't care one bit. Thank you all for the encouragement!" },
    { text: "Foggy morning run. Couldn't see more than a block ahead but it was so peaceful.", photo: 70 },
  ],
  backyardgardeners: [
    { text: "Strawberry harvest is getting out of hand. Jam this weekend I guess 🍓", photo: 1080 },
    { text: "Something is eating my tomato leaves overnight and I can't catch it. Holes everywhere but no bugs during the day. Ideas?" },
    { text: "First year with grapes on the arbor! Only took three years of patience.", photo: 75 },
    { text: "What are you planting for fall? I'm trying garlic and kale for the first time." },
  ],
  vinylrecordcollectors: [
    { text: "Found an original pressing in the dollar bin at a garage sale. Plays perfectly. Best $1 I've ever spent.", photo: 39 },
    { text: "What's spinning this week? I've had the same jazz record on repeat since Sunday." },
    { text: "How do you all clean your records? Thinking about getting a cleaning machine but they're pricey." },
  ],
  weekendboardgamenight: [
    { text: "Next week's game: Wingspan or Catan? Vote in the comments 👇 Loser brings snacks.", riley: true },
    { text: "Still recovering from that six-hour game last Saturday. Rematch is ON." },
    { text: "I'm bringing my new co-op game this week. It's quick to learn, I promise!" },
  ],
  classiccarrestorers: [
    { text: "Pulled her out of a barn last spring. Floor pans were mostly gone but the engine turned over after some work 🔧", photo: 1072 },
    { text: "Dash is finally back together. Every gauge works for the first time in 30 years!", photo: 1070 },
    { text: "Anyone have a good source for chrome trim pieces? The originals are pitted beyond saving." },
    { text: "Took it to its first car show this weekend. A kid asked if it was a spaceship and honestly, close enough.", photo: 1071 },
  ],
  firsttimehomebuyers: [
    { text: "We closed today!! After 11 offers and two inspections that fell through, we finally have keys 🔑🏡", photo: 78 },
    { text: "What did your inspector miss that you wish they'd caught? Trying to make a list of things to double-check." },
    { text: "Rate question: is it worth paying points to buy down the rate if we might move in 5 years?" },
    { text: "Tip: budget for the stuff nobody tells you about. Window coverings alone were almost $900." },
  ],
  catloversunite: [
    { text: "Why does my cat sprint through the house at 3 AM like she's being chased by ghosts? Every. Single. Night." },
    { text: "Adopted a senior cat last month. She's 13, mostly sleeps and purrs like a motorboat. Best decision ever 🐱" },
    { text: "Vet says my boy needs to lose two pounds. Any tips on getting a cat to exercise without him hating me?" },
    { text: "Close-up of the best nose in the house 😻", photo: 40 },
  ],
  selftaughtpiano: [
    { text: "Played my first full song with both hands today. Slowly, with mistakes, but all the way through! 🎹", photo: 1082 },
    { text: "Any recommendations for beginner-friendly sheet music that isn't just nursery songs?" },
    { text: "Practice tip that helped me: 15 minutes every day beats two hours once a week. My hands finally remember stuff." },
  ],
};

const COMMENTS = [
  "Love this!",
  "This is awesome 😍",
  "Thanks for sharing!",
  "Saving this for later",
  "So good",
  "Wow 🤩",
  "Same here haha",
  "Congrats!!",
  "Great tip, thank you",
  "Count me in!",
  "Following",
  "This made my day",
  "Need to try this",
  "Beautiful 👏",
  "100% agree",
];

const REACTIONS: [string, number][] = [["like", 12], ["love", 6], ["care", 1], ["haha", 2], ["wow", 1]];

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
  const old = (
    await run(
      `select m.id, m.path from media m join groups g on g.cover_id = m.id where g.slug in (${placeholders(slugs.length)})
       union select m.id, m.path from media m join post_media pm on pm.media_id = m.id join posts p on p.id = pm.post_id
       join groups g on g.id = p.group_id where g.slug in (${placeholders(slugs.length)})`,
      [...slugs, ...slugs],
    )
  ).rows;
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

  const weighted = (list: [string, number][]) => {
    let roll = r() * list.reduce((n, [, w]) => n + w, 0);
    for (const [value, w] of list) if ((roll -= w) < 0) return value;
    return list[0][0];
  };
  let postCount = 0;
  for (const { id, seed, members, createdAt } of made) {
    const crowd = seed.slug === "weekendboardgamenight" || RILEY_JOINS[seed.slug] ? [...members, riley] : members;
    const list = POSTS[seed.slug] ?? [];
    let at = now - int(1, 6) * 3_600_000;
    const writes: InStatement[] = [];
    for (const post of list) {
      const postId = randomUUID();
      const author = post.riley ? riley : crowd[int(0, members.length - 1)];
      const when = Math.max(createdAt + DAY, at);
      const buf = post.photo ? await fetchCached(`https://picsum.photos/id/${post.photo}/1200/900`) : null;
      const media = buf ? await saveImage(buf, author, { folder: "seed", max: 1200 }) : null;
      writes.push({
        sql: "insert into posts (id, author_id, kind, text, audience, group_id, created_at) values (?, ?, 'status', ?, 'public', ?, ?)",
        args: [postId, author, post.text, id, when],
      });
      if (media) writes.push({ sql: "insert into post_media (post_id, media_id, position) values (?, ?, 0)", args: [postId, media.id] });
      for (const fan of shuffle(crowd.filter((m) => m !== author)).slice(0, int(1, Math.min(14, crowd.length - 1)))) {
        writes.push({
          sql: "insert into reactions (post_id, user_id, type, created_at) values (?, ?, ?, ?)",
          args: [postId, fan, weighted(REACTIONS), when + Math.floor(r() * (now - when))],
        });
      }
      const talkers = shuffle(crowd.filter((m) => m !== author)).slice(0, int(0, 4));
      for (const [i, talker] of talkers.entries()) {
        writes.push({
          sql: "insert into comments (id, post_id, author_id, text, created_at) values (?, ?, ?, ?, ?)",
          args: [randomUUID(), postId, talker, COMMENTS[int(0, COMMENTS.length - 1)], when + Math.floor(((i + r()) / talkers.length) * (now - when))],
        });
      }
      postCount++;
      at -= int(6, 60) * 3_600_000;
    }
    await batch(writes);
  }

  console.log(`Seeded ${GROUPS.length} groups and ${postCount} group posts. Riley is in ${Object.keys(RILEY_JOINS).length} of them.`);

}

main();
