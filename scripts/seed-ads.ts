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
  },
  {
    advertiser: "Fieldnote Planners",
    color: "#c2410c",
    text: "Plan your week in 10 minutes. Our undated planner works whenever you start.",
    headline: "The planner that starts when you do",
    domain: "fieldnoteplanners.example",
    cta: "Learn more",
    photo: 20,
    counts: [415, 32, 12],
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
  },
];

async function main() {
  const owner = (await run("select id from users order by created_at limit 1")).rows[0].id as string;
  const old = (await run("select m.id, m.path from media m join ads a on a.media_id = m.id")).rows;
  await run("delete from ads");
  if (old.length) {
    await run(`delete from media where id in (${placeholders(old.length)})`, old.map((m) => m.id as string));
    await Promise.all(old.map((m) => unlink(path.join(UPLOADS, m.path as string)).catch(() => {})));
  }
  for (const [i, ad] of ADS.entries()) {
    const buf = await fetchCached(`https://picsum.photos/id/${ad.photo}/1200/628`);
    const media = buf ? (await saveImage(buf, owner, { folder: "seed" })).id : null;
    await run(
      `insert into ads (id, advertiser, color, text, headline, domain, cta, media_id, likes, comments, shares, created_at)
       values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [randomUUID(), ad.advertiser, ad.color, ad.text, ad.headline, ad.domain, ad.cta, media, ...ad.counts, Date.now() - i * 3_600_000],
    );
  }
  console.log(`Seeded ${ADS.length} sponsored posts from made-up advertisers.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
