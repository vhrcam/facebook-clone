import { randomUUID } from "node:crypto";
import type { InStatement } from "@libsql/client";
import { batch, run } from "../lib/db";
import { rng, TEST_EMAIL } from "./seed-utils";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

type Step = [number, string, (string | number)?];

const CHATS: { name: string | null; others: number; ago: number; unread: number; steps: Step[] }[] = [
  {
    name: "Saturday hike crew",
    others: 4,
    ago: 25 * MIN,
    unread: 2,
    steps: [
      [1, "@created"],
      [1, "@named", "Saturday hike crew"],
      [1, "Forecast says sunny Saturday. Anyone up for the ridge trail?"],
      [2, "I'm in! What time?"],
      [0, "Same, as long as it's not crazy early 😅"],
      [1, "8:30 at the north lot?"],
      [3, "Works for me. I can drive two people"],
      [0, "I'll take a seat, thanks!"],
      [1, "@added", 4],
      [4, "Hey all! Thanks for the add"],
      [2, "Bring layers, it gets windy at the top"],
      [3, "Who's bringing snacks? I'll do trail mix"],
      [4, "I've got granola bars 🙌"],
    ],
  },
  {
    name: null,
    others: 2,
    ago: 3 * HOUR,
    unread: 0,
    steps: [
      [0, "@created"],
      [0, "Tacos tonight? 🌮"],
      [1, "Always yes"],
      [2, "Can we do 7? I'm stuck at work till 6:30"],
      [0, "7 works. The place on 5th?"],
      [1, "Perfect, I'll grab a table"],
      [2, "LIKE"],
    ],
  },
  {
    name: "Book club 📚",
    others: 4,
    ago: 2 * DAY,
    unread: 0,
    steps: [
      [2, "@created"],
      [2, "@named", "Book club 📚"],
      [2, "Who's hosting this month?"],
      [3, "I can! My place, last Sunday of the month"],
      [0, "Did everyone finish the book? No spoilers but WOW that ending"],
      [4, "Halfway through, don't say anything 🙈"],
      [1, "Ok I need snack ideas for Sunday"],
      [3, "Cheese board, always"],
      [0, "I'll bring cookies"],
    ],
  },
  {
    name: "Fantasy football 🏈",
    others: 5,
    ago: 6 * DAY,
    unread: 0,
    steps: [
      [3, "@created"],
      [3, "@named", "Fantasy football 🏈"],
      [3, "Draft is Thursday at 8, don't be late this year"],
      [1, "That was ONE time"],
      [4, "Still mad about my QB getting hurt week 1"],
      [0, "Trading my kicker for anyone's backup RB, any takers?"],
      [5, "lol no"],
      [2, "Loser buys wings at the end of the season, same rules"],
      [0, "Deal 😤"],
    ],
  },
];

async function main() {
  const r = rng(61);
  const now = Date.now();
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const riley = (await run("select id from users where email = ?", [TEST_EMAIL])).rows[0].id as string;
  const friends = (
    await run(
      `select u.id from users u where u.id in (select user_b from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1)
       order by u.first_name, u.last_name`,
      [riley],
    )
  ).rows.map((row) => row.id as string);
  const pool = [...friends];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  await run("delete from threads where is_group = 1");
  const statements: InStatement[] = [];
  let offset = 0;
  for (const chat of CHATS) {
    const members = [riley, ...Array.from({ length: chat.others }, (_, i) => pool[(offset + i) % pool.length])];
    offset += chat.others - 1;
    const end = now - chat.ago - int(0, 4) * MIN;
    const times: number[] = [];
    for (let i = chat.steps.length - 1, t = end; i >= 0; i--) {
      times[i] = t;
      t -= chat.steps[i][1].startsWith("@") ? int(5, 40) * 1000 : int(1, 9) * MIN + int(0, 59_000);
    }
    const id = randomUUID();
    statements.push({ sql: "insert into threads (id, created_at, last_message_at, is_group, name) values (?, ?, ?, 1, ?)", args: [id, times[0], end, chat.name] });
    for (const [i, [who, text, extra]] of chat.steps.entries()) {
      const kind = text === "@created" ? "created" : text === "@named" ? "named" : text === "@added" ? "added" : text === "LIKE" ? "like" : "text";
      const body = kind === "text" ? text : kind === "named" ? (extra as string) : null;
      const target = kind === "added" ? members[extra as number] : null;
      statements.push({
        sql: "insert into messages (id, thread_id, sender_id, kind, text, target_id, created_at) values (?, ?, ?, ?, ?, ?, ?)",
        args: [randomUUID(), id, members[who], kind, body, target, times[i]],
      });
    }
    const lastRead = chat.unread ? times[times.length - 1 - chat.unread] : end + int(1, 15) * MIN;
    for (const [m, user] of members.entries()) {
      const behind = m > 0 && r() < 0.3 ? times[Math.max(0, times.length - 1 - int(1, 3))] : end + int(1, 30) * MIN;
      statements.push({ sql: "insert into thread_members (thread_id, user_id, last_read_at) values (?, ?, ?)", args: [id, user, m === 0 ? lastRead : Math.min(now, behind)] });
    }
  }
  await batch(statements);
  console.log(`Seeded ${CHATS.length} group chats for ${TEST_EMAIL}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
