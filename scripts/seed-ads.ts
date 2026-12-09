import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { placeholders, run } from "../lib/db";
import { saveImage, UPLOADS } from "../lib/media";
import { fetchCached } from "./seed-utils";

const ADS = [
  {
    advertiser: "Northbound Coffee Co.",
    color: "#6f4e37",
    text: "Fresh-roasted beans at your door every two weeks. Your first bag is on us ☕",
    headline: "Try our house roast free",
    domain: "northboundcoffee.example",
    cta: "Shop now",
    photo: 431,
    counts: [1240, 86, 41],
    shop: {
      offer: "Your first bag is free with any order",
      products: [
        { id: "house-roast", name: "House Roast, 12 oz", price: 1600, photo: 425, about: "Our everyday medium roast. Notes of milk chocolate, toasted almond and a little caramel. Whole bean, roasted the week it ships." },
        { id: "night-shift", name: "Night Shift Dark Roast, 12 oz", price: 1700, photo: 766, about: "A smoky, full-bodied dark roast for cold mornings and long nights. Whole bean." },
        { id: "pour-over-kit", name: "Pour-Over Starter Kit", price: 4200, photo: 1060, about: "Everything you need for a slow morning cup: a glass dripper, 100 filters and a 12 oz bag of House Roast." },
        { id: "stoneware-mug", name: "Stoneware Mug", price: 1400, photo: 755, about: "A 12 oz handmade stoneware mug that keeps your coffee warm a little longer. Dishwasher safe." },
      ],
    },
  },
  {
    advertiser: "Pinecrest Outfitters",
    color: "#2e7d32",
    text: "Trail season is here. Lightweight packs, rain shells and boots built for the long way around 🥾",
    headline: "New hiking gear, up to 30% off",
    domain: "pinecrestoutfitters.example",
    cta: "Shop now",
    photo: 17,
    counts: [892, 54, 23],
    shop: {
      offer: "Up to 30% off new trail gear",
      products: [
        { id: "trailhead-28", name: "Trailhead 28L Backpack", price: 8900, photo: 177, about: "A light day pack with a padded hip belt, a rain cover and room for a 3L water bladder." },
        { id: "ridgeline-jacket", name: "Ridgeline Insulated Jacket", price: 12900, photo: 669, about: "Warm without the bulk. Water-resistant shell, recycled insulation and a hood that fits over a beanie." },
        { id: "switchback-boots", name: "Switchback Hiking Boots", price: 14500, photo: 604, about: "Waterproof leather boots with a grippy sole, broken in by the second hike." },
      ],
    },
  },
  {
    advertiser: "Fieldnote Planners",
    color: "#c2410c",
    text: "Plan your week in 10 minutes. Our undated planner works whenever you start.",
    headline: "The planner that starts when you do",
    domain: "fieldnoteplanners.example",
    cta: "Learn more",
    photo: 0,
    counts: [415, 32, 12],
    form: {
      title: "Get a free printable week",
      intro: "See how the undated layout works before you buy. We'll email you a free printable week to try.",
      questions: [{ key: "planning", label: "How do you plan your week now?", choices: ["Paper planner", "Phone or computer app", "Sticky notes and memory", "I don't plan yet"] }],
      thanks: "Fieldnote Planners will email your free printable week to {email}.",
    },
  },
  {
    advertiser: "Wanderline Travel",
    color: "#0e7490",
    text: "Coastal getaways from $199 a night. Book by Sunday and your second night is half off 🌊",
    headline: "Weekend escapes along the coast",
    domain: "wanderlinetravel.example",
    cta: "Book now",
    photo: 12,
    counts: [2310, 148, 97],
    form: {
      title: "Request a coastal getaway",
      intro: "From $199 a night. Book by Sunday and your second night is half off.",
      questions: [
        { key: "place", label: "Where would you like to stay?", choices: ["Pacific Northwest coast", "Big Sur, California", "Cape Cod", "Outer Banks"] },
        { key: "checkin", label: "Check-in date", input: "date" },
        { key: "nights", label: "Nights", choices: ["1", "2", "3", "4", "5"] },
        { key: "guests", label: "Guests", choices: ["1", "2", "3", "4"] },
      ],
      thanks: "Wanderline Travel will email {email} to confirm your stay.",
    },
  },
  {
    advertiser: "Steepwell Tea",
    color: "#65a30d",
    text: "Loose-leaf teas blended in small batches. Sampler sets ship free this week 🍵",
    headline: "Find your new favorite tea",
    domain: "steepwell.example",
    cta: "Shop now",
    photo: 225,
    counts: [367, 21, 9],
    shop: {
      offer: "Sampler sets ship free this week",
      products: [
        { id: "sampler", name: "Loose-Leaf Sampler Set", price: 2400, photo: 225, about: "Six small-batch blends in reusable tins: two greens, two blacks, an oolong and a chamomile." },
        { id: "ginger-lemon", name: "Ginger Lemon Herbal, 3 oz", price: 1200, photo: 326, about: "Bright ginger, lemon peel and a little lemongrass. Caffeine free and good any time of day." },
        { id: "breakfast-black", name: "Morning Black Tea, 3 oz", price: 1100, photo: 63, about: "A strong Assam blend that stands up to milk and sugar." },
        { id: "wildflower-honey", name: "Wildflower Honey, 12 oz", price: 1300, photo: 312, about: "Raw honey from small apiaries, made for stirring into a hot cup." },
      ],
    },
  },
  {
    advertiser: "Pagecraft Books",
    color: "#7c3aed",
    text: "One hand-picked novel a month, chosen for you by real booksellers 📚",
    headline: "Get your first book for $5",
    domain: "pagecraftbooks.example",
    cta: "Sign up",
    photo: 24,
    counts: [1015, 73, 38],
    form: {
      title: "Get your first book for $5",
      intro: "Tell us what you like to read and a real bookseller will pick your first novel.",
      questions: [{ key: "genre", label: "What do you like to read?", choices: ["Mystery and thriller", "Literary fiction", "Science fiction and fantasy", "Romance", "Historical fiction"] }],
      thanks: "Pagecraft Books will email {email} when your first book is ready to ship.",
    },
  },
];

async function main() {
  const owner = (await run("select id from users order by created_at limit 1")).rows[0].id as string;
  const ids = (await run("select media_id, experience from ads")).rows.flatMap((r) => [
    r.media_id as string | null,
    ...((JSON.parse((r.experience as string | null) ?? "{}").products ?? []) as { photo: string | null }[]).map((p) => p.photo),
  ]);
  const owned = ids.filter((id): id is string => !!id);
  const old = owned.length ? (await run(`select id, path from media where id in (${placeholders(owned.length)})`, owned)).rows : [];
  await run("delete from ads");
  if (old.length) {
    await run(`delete from media where id in (${placeholders(old.length)})`, old.map((m) => m.id as string));
    await Promise.all(old.map((m) => unlink(path.join(UPLOADS, m.path as string)).catch(() => {})));
  }
  for (const [i, ad] of ADS.entries()) {
    const buf = await fetchCached(`https://picsum.photos/id/${ad.photo}/1200/628`);
    const media = buf ? (await saveImage(buf, owner, { folder: "seed" })).id : null;
    let experience = null;
    if ("shop" in ad && ad.shop) {
      const products = [];
      for (const p of ad.shop.products) {
        const photo = await fetchCached(`https://picsum.photos/id/${p.photo}/800/800`);
        products.push({ ...p, photo: photo ? (await saveImage(photo, owner, { folder: "seed" })).id : null });
      }
      experience = { type: "shop", offer: ad.shop.offer, products };
    } else if ("form" in ad && ad.form) experience = { type: "form", ...ad.form };
    await run(
      `insert into ads (id, advertiser, color, text, headline, domain, cta, media_id, experience, likes, comments, shares, created_at)
       values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [randomUUID(), ad.advertiser, ad.color, ad.text, ad.headline, ad.domain, ad.cta, media, experience && JSON.stringify(experience), ...ad.counts, Date.now() - i * 3_600_000],
    );
  }
  console.log(`Seeded ${ADS.length} sponsored posts from made-up advertisers.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
