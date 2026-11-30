import { randomUUID } from "node:crypto";
import { rm } from "node:fs/promises";
import path from "node:path";
import type { InStatement } from "@libsql/client";
import { batch, run } from "../lib/db";
import { saveImage, UPLOADS } from "../lib/media";
import { hashPassword } from "../lib/password";
import { DAY, fetchCached, inPool, PASSWORD, pick, rng, TEST_EMAIL } from "./seed-utils";

type Cluster = "fam" | "hs" | "col" | "work" | "hood" | "old";

const PEOPLE = `
fam|Riley|Carter|m|12|1999
fam|Dana|Carter|f|35|1972
fam|Walter|Carter|m|17|1948
fam|Abby|Carter|f|26|2003
hs|Tyler|Brooks|m|8|1999
hs|Andre|Mitchell|m|7|2000
hs|Cole|Bennett|m|57|1999
hs|Chloe|Bennett|f|9|2001
hs|Kayla|Morgan|f|20|2000
hs|Paige|Holloway|f|15|1999
hs|Hailey|Dawson|f|43|2001
hs|Zoe|Washington|f|38|2002
hs|Lily|Andersen|f|40|2000
hs|Grace|Kim|f|31|1999
col|Jamal|Hayes|m|56|1997
col|Destiny|Hayes|f|49|1999
col|Adrian|Castillo|m|54|1996
col|Ryan|Takahashi|m|58|1995
col|Mei|Lin|f|25|1997
col|Priya|Sharma|f|42|1998
col|Sophie|Grant|f|27|1998
col|Imani|Brooks|f|48|1996
col|Aaliyah|Johnson|f|16|1998
col|Emily|Sandoval|f|5|1997
col|Victor|Alves|m|67|1996
col|Natalie|Cruz|f|23|1996
col|Ashley|Fitzgerald|f|36|1997
col|Nina|Petrova|f|41|1996
work|Marcus|Reed|m|11|1989
work|Ethan|Caldwell|m|13|1993
work|Logan|Pierce|m|14|1995
work|Owen|Gallagher|m|55|1994
work|Omar|Haddad|m|59|1993
work|Sara|Haddad|f|47|1994
work|Daniel|Novak|m|68|1991
work|Jasmine|Patel|f|10|1996
work|Tessa|Reyes|f|30|1995
work|Brooke|Sullivan|f|19|1994
work|Hannah|Lindqvist|f|21|1995
work|Isabella|Russo|f|28|1994
hood|Jason|Whitaker|m|1|1986
hood|Leah|Whitaker|f|32|1988
hood|Kevin|Price|m|6|1990
hood|Allison|Price|f|45|1991
hood|Nathan|Foster|m|53|1992
hood|Jenna|Foster|f|44|1993
hood|Brian|Kowalski|m|18|1983
hood|Lauren|Kowalski|f|24|1985
hood|Derek|Lawson|m|3|1984
hood|Shane|Murphy|m|52|1987
hood|Maria|Santos|f|34|1983
hood|Amber|Collins|f|29|1991
hood|Megan|O'Brien|f|22|1993
hood|Bianca|Lopez|f|39|1994
hood|Isaac|Boateng|m|51|1991
hood|Lucas|Moreno|m|60|1990
hood|Graham|Ellis|m|61|1988
hood|Tom|Becker|m|0|1979
old|Gene|Pruitt|m|50|1955
old|Linda|Pruitt|f|0|1957
old|Harold|Jensen|m|63|1946
old|Curtis|Bell|m|64|1960
old|Ray|Dalton|m|66|1953
old|Glen|Hartley|m|69|1957
old|Lou|Washington|m|70|1951
`
  .trim()
  .split("\n")
  .map((line) => {
    const [cluster, first, last, gender, img, year] = line.split("|");
    return { cluster: cluster as Cluster, first, last, gender: gender === "m" ? "male" : "female", img: Number(img), year: Number(year) };
  });

const RILEY_FRIENDS = "Dana Walter Abby Tyler Andre Cole Kayla Paige Zoe Lily Grace Jamal Adrian Ryan Mei Priya Sophie Imani Emily Victor Marcus Ethan Logan Owen Omar Daniel Jasmine Tessa Jason Kevin Shane".split(" ");
const TO_RILEY = "Chloe Hailey Destiny Natalie Sara Brian Linda".split(" ");
const FROM_RILEY = "Brooke Ashley".split(" ");
const EXTRA_FRIENDS = [
  ["Dana", "Leah"], ["Dana", "Allison"], ["Dana", "Jenna"], ["Dana", "Lauren"], ["Dana", "Maria"], ["Dana", "Amber"],
  ["Abby", "Zoe"], ["Abby", "Hailey"], ["Abby", "Chloe"], ["Abby", "Lily"], ["Lou", "Zoe"], ["Dana", "Megan"],
  ["Tyler", "Jamal"], ["Grace", "Mei"], ["Marcus", "Jason"], ["Kevin", "Logan"], ["Shane", "Derek"], ["Priya", "Jasmine"],
];
const COUPLES = [
  ["Jason", "Leah", "married", "2014-06-21"], ["Kevin", "Allison", "married", "2016-09-10"], ["Nathan", "Jenna", "married", "2019-05-18"],
  ["Brian", "Lauren", "married", "2010-08-07"], ["Omar", "Sara", "married", "2021-10-02"], ["Gene", "Linda", "married", "1978-06-03"],
  ["Tyler", "Kayla", "in_relationship", "2024-02-14"], ["Adrian", "Natalie", "engaged", "2025-12-24"],
];

const OHIO = ["Columbus, Ohio", "Dayton, Ohio", "Cincinnati, Ohio", "Cleveland, Ohio", "Kettering, Ohio", "Springfield, Ohio", "Beavercreek, Ohio", "Xenia, Ohio"];
const SUBURBS = ["Westerville, Ohio", "Dublin, Ohio", "Hilliard, Ohio", "Grove City, Ohio", "Worthington, Ohio", "Columbus, Ohio"];
const ELSEWHERE = ["Chicago, Illinois", "Nashville, Tennessee", "Denver, Colorado", "Austin, Texas", "Louisville, Kentucky", "Pittsburgh, Pennsylvania", "Detroit, Michigan", "Grand Rapids, Michigan", "Milwaukee, Wisconsin", "Minneapolis, Minnesota", "St. Louis, Missouri", "Atlanta, Georgia", "Charlotte, North Carolina", "Indianapolis, Indiana"];
const JOBS = ["Nurse at Riverside Medical Center", "Teacher at Northfield Elementary", "Barista at Maple Street Coffee", "Mechanic at Hartley Auto Repair", "Real Estate Agent at Keystone Realty", "Electrician at Summit Electric", "Manager at Pine Ridge Outfitters", "Graphic Designer at Lumen Studio", "Dental Hygienist at Bright Smiles Dental", "Personal Trainer at Ironworks Gym", "Pharmacist at Corner Pharmacy", "Accountant at Ledger & Line", "Photographer at Golden Hour Photo", "Chef at The Copper Pot"];
const WORK_TITLES = ["Software Engineer", "Product Designer", "QA Engineer", "Account Manager", "Data Analyst", "Project Manager", "Support Lead", "Operations Coordinator", "Marketing Specialist", "Recruiter", "Engineering Manager", "UX Researcher"];
const SCHOOLS = ["Ohio State University", "University of Dayton", "Wright State University", "Miami University", "University of Cincinnati", "Sinclair College", "Ohio University", "Kent State University"];
const BIOS = ["Coffee first ☕", "Dog mom 🐶", "Living my best life ✨", "Go Bucks! 🏈", "Proud dad of two", "Just here for the memes", "Sunsets and road trips 🌅", "Faith • Family • Friends", "Always planning the next trip ✈️", "Plant parent 🌿", "Gym, work, sleep, repeat", "Making memories one day at a time", null, null, null];
const COVERS = [10, 11, 15, 16, 17, 28, 29, 39, 43, 46, 47, 49, 50, 54, 57, 58, 59, 63, 65, 67, 74, 76, 82, 84, 88, 96, 101, 103, 104, 110, 116, 118, 120, 122, 124, 127, 128, 129, 130, 133, 134, 135, 136, 137, 141, 142, 143, 144];

async function main() {
  const r = rng(20261130);
  const now = Date.now();
  const today = new Date();
  await run("delete from users");
  await run("delete from threads");
  await rm(path.join(UPLOADS, "seed"), { recursive: true, force: true });

  const hash = await hashPassword(PASSWORD);
  const people = PEOPLE.map((p) => ({ ...p, id: randomUUID() }));
  const byFirst = new Map(people.map((p) => [p.first, p]));
  const birthdayShift: Record<string, number> = { Tyler: 0, Mei: 0, Kayla: 2, Owen: 5 };

  const users: InStatement[] = people.map((p) => {
    const riley = p.first === "Riley";
    const shift = birthdayShift[p.first];
    let month = Math.floor(r() * 12) + 1;
    let day = Math.floor(r() * 28) + 1;
    if (shift !== undefined) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + shift);
      [month, day] = [d.getMonth() + 1, d.getDate()];
    }
    if (riley) [month, day] = [8, 22];
    const city =
      p.cluster === "hood" ? pick(r, SUBURBS)
      : p.cluster === "work" || p.cluster === "col" ? (r() < 0.75 ? "Columbus, Ohio" : pick(r, ELSEWHERE))
      : p.cluster === "old" ? pick(r, OHIO.slice(1))
      : r() < 0.6 ? pick(r, OHIO) : pick(r, ELSEWHERE);
    const hometown = p.cluster === "hs" || p.cluster === "fam" || p.cluster === "old" ? pick(r, ["Dayton, Ohio", "Kettering, Ohio", "Beavercreek, Ohio"]) : pick(r, [...OHIO, ...ELSEWHERE]);
    const work =
      riley ? "Software Developer at Brightline Logistics"
      : p.cluster === "work" ? `${pick(r, WORK_TITLES)} at Brightline Logistics`
      : p.cluster === "old" ? (r() < 0.6 ? "Retired" : pick(r, JOBS))
      : r() < 0.75 ? pick(r, JOBS) : null;
    const school = riley ? "Ohio State University" : p.cluster === "old" ? null : r() < 0.7 ? pick(r, SCHOOLS) : null;
    const joined = Math.max(Date.UTC(2009, 0, 1), Date.UTC(p.year + 14, 0, 1)) + Math.floor(r() * 3 * 365) * DAY;
    return {
      sql: `insert into users (id, email, password_hash, first_name, last_name, username, birthday, gender, bio, work, school, city, hometown,
            last_active_at, created_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        p.id,
        riley ? TEST_EMAIL : `${p.first}.${p.last}`.toLowerCase().replace(/'/g, "") + "@example.com",
        hash,
        p.first,
        p.last,
        `${p.first}.${p.last}`.toLowerCase().replace(/'/g, ""),
        `${p.year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
        p.gender,
        riley ? "Building things on the internet 💻" : pick(r, BIOS),
        work,
        school,
        riley ? "Columbus, Ohio" : city,
        riley ? "Dayton, Ohio" : hometown,
        now - Math.floor(r() * 3 * DAY),
        Math.min(joined, now - 400 * DAY),
      ],
    };
  });
  await batch(users);

  const couples: InStatement[] = COUPLES.flatMap(([a, b, status, since]) => [
    { sql: "update users set relationship = ?, partner_id = ?, relationship_since = ? where id = ?", args: [status, byFirst.get(b)!.id, since, byFirst.get(a)!.id] },
    { sql: "update users set relationship = ?, partner_id = ?, relationship_since = ? where id = ?", args: [status, byFirst.get(a)!.id, since, byFirst.get(b)!.id] },
  ]);
  await batch(couples);

  const pairs = new Set<string>();
  const addFriends = (a: string, b: string) => {
    if (a === b) return;
    pairs.add(a < b ? `${a}|${b}` : `${b}|${a}`);
  };
  const riley = byFirst.get("Riley")!;
  for (const name of RILEY_FRIENDS) addFriends(riley.id, byFirst.get(name)!.id);
  for (const [a, b] of [...EXTRA_FRIENDS, ...COUPLES]) addFriends(byFirst.get(a)!.id, byFirst.get(b)!.id);
  for (const a of people) {
    for (const b of people) {
      if (a.id >= b.id || a === riley || b === riley) continue;
      const same = a.cluster === b.cluster || (a.cluster === "fam" && b.cluster === "old") || (a.cluster === "old" && b.cluster === "fam");
      if (r() < (same ? 0.62 : 0.035)) addFriends(a.id, b.id);
    }
  }
  const friendships: InStatement[] = [...pairs].map((key) => {
    const [a, b] = key.split("|");
    return { sql: "insert into friendships (user_a, user_b, created_at) values (?, ?, ?)", args: [a, b, now - Math.floor(r() * 2500 + 30) * DAY] };
  });
  await batch(friendships);

  const requests: InStatement[] = [
    ...TO_RILEY.map((n, i) => ({ from: byFirst.get(n)!.id, to: riley.id, at: now - (i * 3 + 1) * DAY - Math.floor(r() * DAY) })),
    ...FROM_RILEY.map((n, i) => ({ from: riley.id, to: byFirst.get(n)!.id, at: now - (i + 2) * DAY })),
  ].flatMap(({ from, to, at }) => [
    { sql: "insert into friend_requests (from_id, to_id, created_at) values (?, ?, ?)", args: [from, to, at] },
    {
      sql: "insert into notifications (id, user_id, actor_id, type, created_at) values (?, ?, ?, 'friend_request', ?)",
      args: [randomUUID(), to, from, at],
    },
  ]);
  await batch(requests);

  let photos = 0;
  const covers = [...COVERS];
  await inPool(people, 8, async (p) => {
    const posts: InStatement[] = [];
    if (p.img) {
      const buf = await fetchCached(`https://i.pravatar.cc/600?img=${p.img}`);
      if (buf) {
        const media = await saveImage(buf, p.id, { folder: "seed", max: 720 });
        const postId = randomUUID();
        posts.push(
          { sql: "update users set avatar_id = ? where id = ?", args: [media.id, p.id] },
          {
            sql: "insert into posts (id, author_id, kind, audience, created_at) values (?, ?, 'avatar', 'public', ?)",
            args: [postId, p.id, now - Math.floor(r() * 500 + 20) * DAY],
          },
          { sql: "insert into post_media (post_id, media_id, position) values (?, ?, 0)", args: [postId, media.id] },
        );
        photos++;
      }
    }
    const coverId = p.first === "Riley" ? 1018 : r() < 0.72 ? covers.shift() : undefined;
    if (coverId) {
      const buf = await fetchCached(`https://picsum.photos/id/${coverId}/1640/624`);
      if (buf) {
        const media = await saveImage(buf, p.id, { folder: "seed", max: 1640 });
        const postId = randomUUID();
        posts.push(
          { sql: "update users set cover_id = ? where id = ?", args: [media.id, p.id] },
          {
            sql: "insert into posts (id, author_id, kind, audience, created_at) values (?, ?, 'cover', 'public', ?)",
            args: [postId, p.id, now - Math.floor(r() * 700 + 40) * DAY],
          },
          { sql: "insert into post_media (post_id, media_id, position) values (?, ?, 0)", args: [postId, media.id] },
        );
        photos++;
      }
    }
    if (posts.length) await batch(posts);
  });

  console.log(`Seeded ${people.length} people, ${pairs.size} friendships, ${TO_RILEY.length + FROM_RILEY.length} requests, ${photos} photos.`);
  console.log(`Sign in as ${TEST_EMAIL} / ${PASSWORD} (every seeded person uses the same password).`);
}

main();
