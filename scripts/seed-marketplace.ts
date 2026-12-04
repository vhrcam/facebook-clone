import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import type { InStatement } from "@libsql/client";
import { batch, placeholders, run } from "../lib/db";
import { saveImage, UPLOADS } from "../lib/media";
import { shortPlace } from "../lib/places";
import { DAY, fetchCached, rng, TEST_EMAIL } from "./seed-utils";

type Seed = { title: string; price: number; category: string; condition: string; photo: number; about: string; riley?: boolean; sold?: boolean };

const LISTINGS: Seed[] = [
  { title: "MacBook Air 13-inch", price: 450, category: "electronics", condition: "used_good", photo: 119, about: "Works great and the battery still lasts about 5 hours. Comes with the charger and the original box. Small scuff on the bottom, otherwise clean." },
  { title: "13-inch laptop, 8GB RAM, 256GB SSD", price: 275, category: "electronics", condition: "used_good", photo: 0, about: "Reset to factory settings and ready to go. Fast enough for school and streaming. Charger included." },
  { title: "iPhone 12, 128GB, unlocked", price: 220, category: "electronics", condition: "used_like_new", photo: 160, about: "Always in a case with a screen protector since day one. Battery health 89%. Unlocked for any carrier." },
  { title: "Noise cancelling headphones", price: 85, category: "electronics", condition: "used_like_new", photo: 26, about: "Barely used, I got a second pair as a gift. Comes with the case and cable." },
  { title: "Record player with built-in preamp", price: 120, category: "entertainment", condition: "used_good", photo: 39, about: "Belt drive turntable that plugs straight into powered speakers. New needle in October." },
  { title: "Wireless game controller", price: 35, category: "electronics", condition: "used_good", photo: 96, about: "Works with PC and console. Both thumbsticks are tight, no drift. USB cable included.", riley: true },
  { title: "Mechanical keyboard + drawing tablet", price: 90, category: "office", condition: "used_like_new", photo: 60, about: "Selling my old desk setup together. Keyboard has brown switches. Tablet comes with the pen and spare tips.", riley: true },
  { title: "MacBook Pro 2019 for parts", price: 150, category: "electronics", condition: "used_fair", photo: 8, about: "Screen is fine but it won't charge. Probably the board. Selling as is for parts or repair." },
  { title: "Guitar effects pedals (set of 3)", price: 140, category: "instruments", condition: "used_like_new", photo: 145, about: "Overdrive, delay and a tuner. All work perfectly. Patch cables included. Not shipping, pickup only." },
  { title: "88-key digital piano with stand", price: 300, category: "instruments", condition: "used_good", photo: 1082, about: "Weighted keys, sounds great with headphones. Includes the stand, bench and sustain pedal." },
  { title: "8-channel audio mixer", price: 95, category: "instruments", condition: "used_good", photo: 304, about: "Used for a small church band. A couple of faders are a little stiff but everything works." },
  { title: "Cymbal and boom stands", price: 40, category: "instruments", condition: "used_good", photo: 157, about: "Two sturdy stands from my old drum kit. Felts and wing nuts included." },
  { title: "1938 coupe project car", price: 8500, category: "vehicles", condition: "used_fair", photo: 111, about: "Runs and drives. Needs paint and a new interior. Title in hand. Serious inquiries only please." },
  { title: "Pair of 1960s British sedans", price: 14900, category: "vehicles", condition: "used_good", photo: 133, about: "Selling both together. One is a daily driver, the other is for parts. Garage kept." },
  { title: "1974 camper van", price: 18000, category: "vehicles", condition: "used_good", photo: 183, about: "Rebuilt engine, new tires, pop top works. We've taken it on three road trips this year with no problems." },
  { title: "16 ft fishing boat with trailer", price: 3200, category: "vehicles", condition: "used_good", photo: 211, about: "25 hp motor, new battery, trailer lights work. Ready for spring." },
  { title: "1950s pickup, barn find", price: 6000, category: "vehicles", condition: "used_fair", photo: 1072, about: "Sat in a barn for 30 years. Engine turns over. Great project truck." },
  { title: "Vintage road bike, 56cm", price: 180, category: "sports", condition: "used_good", photo: 76, about: "Steel frame, new brake pads and bar tape. Shifts smoothly. Fits someone about 5'9\" to 6'." },
  { title: "City cruiser bike with basket", price: 120, category: "sports", condition: "used_good", photo: 212, about: "Comfortable upright ride, 3 speeds. Basket and kickstand included." },
  { title: "Kids' red tricycle", price: 25, category: "family", condition: "used_good", photo: 146, about: "Our youngest outgrew it. Some scratches on the paint but it's sturdy." },
  { title: "White heels, size 8", price: 30, category: "apparel", condition: "used_like_new", photo: 21, about: "Worn once to a wedding. Very comfortable for heels." },
  { title: "Solid wood dining table", price: 250, category: "home", condition: "used_good", photo: 42, about: "Seats six. Some wear on the top that gives it character. You pick up, we can help load." },
  { title: "Large wall clock", price: 20, category: "home", condition: "used_like_new", photo: 175, about: "18 inches across, silent movement so no ticking.", riley: true, sold: true },
  { title: "Handmade dreamcatcher", price: 15, category: "home", condition: "new", photo: 104, about: "I make these by hand. Different colors available, message me." },
  { title: "Glass French press + flowers vase", price: 18, category: "home", condition: "used_like_new", photo: 225, about: "34 oz French press, works perfectly. Throwing in the glass vase too." },
  { title: "Vintage coffee mug", price: 8, category: "home", condition: "used_good", photo: 30, about: "Found at an estate sale, too cute not to share. No chips." },
  { title: "White wooden beach chair", price: 45, category: "garden", condition: "used_good", photo: 268, about: "Solid wood Adirondack-style chair. Could use a fresh coat of paint." },
  { title: "Potted cactus, 6 inch", price: 12, category: "garden", condition: "new", photo: 248, about: "Healthy and easy to care for. Pot included. Have a few more if you want a set." },
  { title: "Everbearing strawberry plants", price: 5, category: "garden", condition: "new", photo: 1080, about: "$5 each or 5 for $20. Already producing berries." },
  { title: "Fresh garden vegetables box", price: 15, category: "garden", condition: "new", photo: 292, about: "Whatever's ready this week from our garden. Onions, peppers, herbs and more." },
  { title: "Reclaimed barn wood boards", price: 60, category: "homeimprovement", condition: "used_good", photo: 307, about: "About 40 square feet. Great for an accent wall or shelves. Nails removed." },
  { title: "Vintage rangefinder film camera", price: 110, category: "hobbies", condition: "used_good", photo: 250, about: "Shutter fires at all speeds and the light meter works. Shot a test roll last month and it came out great." },
  { title: "Film camera accessories lot", price: 45, category: "hobbies", condition: "used_good", photo: 36, about: "Lens caps, filters, a strap, a light meter and a few other odds and ends. All for one price." },
  { title: "Compact film camera", price: 60, category: "hobbies", condition: "used_good", photo: 319, about: "Point and shoot, fully automatic. Fresh batteries in it." },
  { title: "Free desk accessories", price: 0, category: "home", condition: "used_good", photo: 252, about: "Moving and don't want to pack these. Pens, organizers, a desk lamp. Must pick up this week." },
  { title: "Local raw honey, 1 lb jar", price: 10, category: "classifieds", condition: "new", photo: 312, about: "From our backyard hives. Unfiltered and delicious. Message to pick up." },
];

const RILEY_SAVES = [0, 9, 31];

async function main() {
  const r = rng(20261204);
  const now = Date.now();
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const riley = (await run("select id from users where email = ?", [TEST_EMAIL])).rows[0].id as string;
  const people = (await run("select id, city from users where id != ? and city is not null order by id", [riley])).rows.map((u) => ({
    id: u.id as string,
    city: u.city as string,
  }));
  const rileyCity = ((await run("select city from users where id = ?", [riley])).rows[0]?.city as string | null) ?? "Columbus, Ohio";

  const titles = LISTINGS.map((l) => l.title);
  const old = (
    await run(
      `select m.id, m.path from media m join listing_photos p on p.media_id = m.id join listings l on l.id = p.listing_id
       where l.title in (${placeholders(titles.length)})`,
      titles,
    )
  ).rows;
  await run(`delete from listings where title in (${placeholders(titles.length)})`, titles);
  if (old.length) {
    await run(`delete from media where id in (${placeholders(old.length)})`, old.map((m) => m.id as string));
    await Promise.all(old.map((m) => unlink(path.join(UPLOADS, m.path as string)).catch(() => {})));
  }

  const statements: InStatement[] = [];
  const ids: string[] = [];
  for (const [i, l] of LISTINGS.entries()) {
    const seller = l.riley ? { id: riley, city: rileyCity } : people[int(0, people.length - 1)];
    const id = randomUUID();
    ids.push(id);
    const at = now - int(1, 20 * 24) * 3_600_000 - i * 60_000;
    const buf = await fetchCached(`https://picsum.photos/id/${l.photo}/1200/1200`);
    if (!buf) continue;
    const media = await saveImage(buf, seller.id, { folder: "seed", max: 1200 });
    statements.push(
      {
        sql: "insert into listings (id, seller_id, title, price, category, condition, description, location, status, created_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        args: [id, seller.id, l.title, l.price, l.category, l.condition, l.about, shortPlace(seller.city), l.sold ? "sold" : "active", at],
      },
      { sql: "insert into listing_photos (listing_id, media_id, position) values (?, ?, 0)", args: [id, media.id] },
    );
    const start = int(0, people.length - 5);
    for (const fan of people.filter((p) => p.id !== seller.id).slice(start, start + int(0, 4))) {
      statements.push({ sql: "insert or ignore into saved_listings (user_id, listing_id, saved_at) values (?, ?, ?)", args: [fan.id, id, at + DAY / 2] });
    }
  }
  for (const i of RILEY_SAVES) {
    statements.push({ sql: "insert or ignore into saved_listings (user_id, listing_id, saved_at) values (?, ?, ?)", args: [riley, ids[i], now - (i + 1) * 3_600_000] });
  }
  await batch(statements);
  console.log(`Seeded ${LISTINGS.length} Marketplace listings. Riley is selling ${LISTINGS.filter((l) => l.riley).length} and saved ${RILEY_SAVES.length}.`);
}

main();
