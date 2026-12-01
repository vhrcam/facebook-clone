import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import type { InStatement } from "@libsql/client";
import { batch, placeholders, run } from "../lib/db";
import { saveImage, UPLOADS } from "../lib/media";
import { BACKGROUNDS } from "../components/feed/backgrounds";
import { FEELINGS } from "../components/feed/feelings";
import { DAY, fetchCached, inPool, pick, rng, TEST_EMAIL } from "./seed-utils";

const MIN = 60_000;
const HOUR = 60 * MIN;

const STATUS = [
  "Finally finished the garden fence. Only took three weekends and one very sore thumb 🔨",
  "Does anyone have a good mechanic they trust around here? The car is making a noise I don't love.",
  "Coffee first. Everything else second ☕",
  "Just signed up for my first half marathon. Somebody remind me why in about eight weeks 😅",
  "Thank you all so much for the birthday wishes yesterday! I read every single one ❤️",
  "Power's been out since 6am. Board games by candlelight it is 🕯️",
  "New job starts Monday. Nervous and excited in equal amounts.",
  "Why does every recipe say \"prep time 10 minutes\" like I'm a professional chef",
  "Can't believe December starts tomorrow. Where did this year go?",
  "Kids made me breakfast in bed this morning. The kitchen will never recover but my heart is full 🥞",
  "Anyone else's dog suddenly terrified of the vacuum after six years of being totally fine with it?",
  "Officially moved in! Still living out of boxes but it already feels like home 🏡",
  "Three days without coffee. I would not recommend it.",
  "Looking for book recommendations for a long flight. Go!",
  "Grateful for friends who show up with soup when you're sick 🍲",
  "Hot take: breakfast for dinner is the best dinner.",
  "Passed my exam!!! All those late nights finally paid off 🎉",
  "If you're near the park this weekend, the farmers market is back and the peach stand is incredible.",
  "Brought the plants inside for the winter and now the living room is basically a jungle 🌿",
  "Just watched the season finale and I need someone to talk to about it immediately",
  "Ran into my third grade teacher at the grocery store today and she still remembered my name.",
  "Taking a little break from my phone this week. Call if you need me!",
  "The new bakery downtown is dangerous. Three visits in four days.",
  "Learning guitar at 34. My fingers hate me but I'm having a blast 🎸",
  "Huge thanks to everyone who came out to the fundraiser Saturday. We raised more than double our goal!",
  "First snow of the year! Hot chocolate and movies all afternoon ❄️",
  "The one day I forget my umbrella, of course it pours",
  "Spent the whole weekend repainting the kitchen. Never again. (Until next spring.)",
  "Big day tomorrow. Positive thoughts appreciated 🙏",
  "Anyone have a spare ticket for Saturday's game? Asking for me.",
  "Leftover pie for breakfast is a holiday tradition and I will not be taking questions",
  "Somebody please explain why my smoke detector only chirps at 3am",
];

const CAPTIONS = [
  "Sunday mornings like this 🌅",
  "Took the long way home today and I'm glad I did",
  "Not a bad view for lunch",
  "Weekend reset 🌲",
  "Couldn't stop staring at this sky",
  "Found a new favorite spot",
  "Little things",
  "Road trip, day 3. Still haven't run out of snacks 🚗",
  "Back where it all started",
  "Golden hour never misses ✨",
  "Out exploring with no plan. Best kind of day.",
  "Fresh air and good company",
  "Can we go back already?",
  "Morning walk views",
  "Saw this and had to pull over",
  "Photo dump from the last few weeks 📸",
  "A few favorites from the trip",
  "Home for the holidays",
  "Quiet one today",
  "",
  "",
];

const SHORT = [
  "Good morning everyone! Have a great day ☀️",
  "Who's still up?",
  "Friday can't come soon enough",
  "Grateful for every single one of you ❤️",
  "Pizza or tacos tonight? Go.",
  "New week, new goals 💪",
  "I need a vacation from my vacation",
  "Be kind. It's free.",
  "Is it the weekend yet?",
  "Hope everyone had a great Thanksgiving 🦃",
  "Today was a good day.",
];

const LONG = [
  "Spent my Saturday volunteering at the animal shelter and I can't stop thinking about it. There's a senior dog there named Biscuit who has been waiting for a home for almost a year. He's gentle, he's house trained, he walks perfectly on a leash and he just wants someone to lean on. Most people walk right past the older dogs because they want a puppy, and I get it, but these guys have so much love left to give. If you've been thinking about adopting, please consider an older pet. And if you can't adopt, shelters always need blankets, towels and people to help on weekends. I'll be back next Saturday if anyone wants to come with me!",
  "One year ago today I walked into a new job with zero experience in the field and a whole lot of imposter syndrome. I almost turned the offer down because I was sure they'd figure out I had no idea what I was doing. Turns out nobody knows what they're doing at first. You ask questions, you mess up, you fix it and you learn. I've had the best mentors, I've made friends I didn't expect to make, and I finally feel like I belong there. If you're on the fence about a big change, this is your sign. Take the leap. Future you will thank you.",
  "I don't usually post personal stuff on here, but I wanted to say thank you. The last couple of months have been a lot. Between the surgery and the recovery, there were days I couldn't do much more than lie on the couch. So many of you sent meals, texts, cards and silly videos that made me laugh until it hurt (literally). I'm finally back on my feet, back at work and slowly getting back into the gym. I'm so lucky to have people like you in my life. I'll never forget it. ❤️",
  "Six months since we packed everything into a truck and drove 1,400 miles to start over. Some days I still miss home so much it hurts, especially around the holidays. But we've found a great little community here. The neighbors invited us to Thanksgiving, the kids love their school and I've finally learned which grocery store has the good bread. Change is hard, but it's also kind of wonderful. To everyone back home: we miss you and the guest room is always ready!",
  "Crossed the finish line of my first marathon this morning!! Four hours, forty-one minutes, two blisters and one very emotional moment at mile 22 when I saw my family holding the sign. A year ago I couldn't run to the end of my street without stopping. If you've been thinking about starting something hard, start small and keep showing up. That's honestly the whole secret. Now if you'll excuse me, I'm going to eat everything in this house and not move for three days.",
];

const TAGGED = [
  "Best dinner with the best people 🍝",
  "Game night got a little competitive 😂",
  "Finally got everyone together after way too long",
  "Road trip crew 🚗",
  "Happy hour turned into happy evening",
  "Couldn't ask for better friends",
  "Hiking squad back at it ⛰️",
  "Birthday brunch was a success 🥂",
];

const TIMELINE = [
  "Happy birthday!! 🎂 Hope today is as great as you are",
  "Saw this place and thought of you immediately. We have to go!",
  "Miss you! Let's get coffee soon ☕",
  "Thanks again for helping me move this weekend. I owe you big time",
  "Congrats on the new job!! So proud of you 🎉",
  "Happy belated birthday! Sorry I'm late 🙈",
];

const SHARE = ["This is so true 😂", "Everyone needs to see this", "Wow", "Love this ❤️", "", "Saving this for later", "Couldn't agree more", ""];

const COMMENTS = [
  "Love this! ❤️",
  "This is amazing",
  "So happy for you!!",
  "Haha this is so you 😂",
  "Congrats!! 🎉",
  "Miss you!",
  "We need to catch up soon",
  "Looks like so much fun",
  "Wow 😍",
  "Proud of you!",
  "Okay this made my day",
  "Count me in next time!",
  "Same here honestly",
  "You're too funny 😂",
  "Sending good vibes your way 🙏",
  "This is the best news",
  "Can't wait to see you!",
  "Totally agree",
  "Ha! I needed this today",
  "Good luck!! You've got this 💪",
  "Yes!! Finally",
  "Love you guys ❤️",
  "That sounds amazing",
  "Hope you're feeling better soon",
  "Ugh I'm so jealous",
  "This is everything",
];

const PHOTO_COMMENTS = [
  "Where is this??",
  "Beautiful!",
  "Stunning 😍",
  "I want to go!",
  "Okay but how did you get this shot?",
  "Gorgeous view",
  "Putting this on my list",
  "Wow, frame this one",
];

const REPLIES = [
  "Thank you!! ❤️",
  "Haha right?? 😂",
  "Thanks so much!",
  "Let's plan something soon!",
  "Next time for sure",
  "Miss you too!",
  "It was even better in person",
  "I'll send you the details",
  "You know it 😎",
  "Appreciate you!",
  "Right back at you",
  "100%",
  "Thank you, means a lot 🙏",
  "Haha I'll tell you all about it",
  "Agreed!!",
];

const STORY_TEXT = [
  "Monday mood: coffee first ☕",
  "Can't believe it's already December!",
  "Big news coming soon 👀",
  "Grateful for good friends and good food 🍝",
  "Who's going to the game Saturday? 🏈",
  "Rainy day, cozy blanket, good book 📚",
  "Today's goal: drink more water 💧",
  "Counting down to the weekend ⏳",
];

type Line = [0 | 1, string];

const CHATS: Line[][] = [
  [[0, "Hey! Are we still on for Saturday?"], [1, "Yes! 11 at the usual place?"], [0, "Perfect, I'll grab a table"], [1, "See you then 🙌"]],
  [[0, "Did you see the game last night??"], [1, "I fell asleep at halftime 😴"], [0, "You missed the best comeback all season"], [1, "Nooo don't tell me anything else, I'm watching the replay tonight"]],
  [[0, "Can you send me that recipe from Sunday?"], [1, "Sure, give me a sec to find it"], [1, "It's the lemon chicken one from the blue cookbook. Page 84!"], [0, "You're the best ❤️"]],
  [[0, "Happy birthday!! 🎂🎉"], [1, "Thank you!! Miss you"], [0, "Miss you more. Lunch soon?"], [1, "Definitely. Next week?"]],
  [[0, "Running 10 minutes late, sorry!"], [1, "No worries, I just got here too"]],
  [[0, "Is your brother still selling his bike?"], [1, "I think so, let me ask"], [1, "He says $120 and it's yours"], [0, "Deal. Can I pick it up Thursday?"], [1, "LIKE"]],
  [[0, "Thanks again for helping with the move"], [1, "Anytime! How's the new place?"], [0, "Boxes everywhere but we love it"], [0, "PHOTO"], [1, "Oh that light!! Send more pics when it's done"]],
  [[0, "Are you going to the party Friday?"], [1, "Maybe! Who else is going?"], [0, "Pretty much everyone from work"], [1, "Okay I'm in"]],
  [[0, "Good luck today! You've got this 💪"], [1, "Thank you!! So nervous"], [1, "It went really well I think!"], [0, "Knew it 🎉"]],
  [[0, "What was the show you told me about?"], [1, "The one with the chefs?"], [0, "Yes!"], [1, "I can never remember the name either 😂 I'll text you when I find it"]],
  [[0, "Can I borrow your ladder this weekend?"], [1, "Of course. It's in the garage, grab it whenever"], [0, "Thank you!"]],
  [[0, "Look what I found cleaning out the closet"], [0, "PHOTO"], [1, "Oh my gosh I remember that trip!"], [0, "We have to go back"]],
  [[0, "Coffee tomorrow morning?"], [1, "LIKE"]],
  [[0, "Did you get home okay?"], [1, "Yep! Thanks for tonight, that was so fun"], [0, "We need to do that more often"]],
  [[0, "Heads up, the road by the school is closed today"], [1, "Thanks for the warning! I'll take the long way"]],
  [[0, "Want to try the new taco place this weekend?"], [1, "Yes please. Saturday night?"], [0, "Saturday works, I'll make a reservation"]],
];

const MISSING = new Set([86, 97, 105, 138, 148, 150, 205, 207, 224, 226, 245, 246, 262, 285, 286, 298, 303, 332, 333, 346, 359, 394]);
const PICSUM = Array.from({ length: 390 }, (_, i) => i + 10).filter((id) => !MISSING.has(id));
const SIZES: [number, number][] = [
  [1080, 810],
  [1080, 810],
  [810, 1080],
  [1080, 1080],
  [1200, 675],
];

type Plan = {
  id: string;
  author: string;
  target: string | null;
  text: string | null;
  background: string | null;
  feeling: string | null;
  audience: string;
  photos: number;
  tags: string[];
  shared: string | null;
  at: number;
  media: string[];
};

async function cleanup() {
  const { rows } = await run(
    `select m.id, m.path from media m join post_media pm on pm.media_id = m.id join posts p on p.id = pm.post_id
     where p.kind not in ('avatar', 'cover')
     union select m.id, m.path from media m join messages x on x.media_id = m.id
     union select m.id, m.path from media m join stories s on s.media_id = m.id`,
  );
  await run("delete from posts where kind not in ('avatar', 'cover')");
  await run("delete from threads");
  await run("delete from stories");
  if (!rows.length) return;
  await run(`delete from media where id in (${placeholders(rows.length)})`, rows.map((r) => r.id as string));
  await Promise.all(rows.map((r) => unlink(path.join(UPLOADS, r.path as string)).catch(() => {})));
}

async function chunks(statements: InStatement[]) {
  for (let i = 0; i < statements.length; i += 400) await batch(statements.slice(i, i + 400));
}

async function main() {
  const r = rng(58);
  const now = Date.now();
  const chance = (p: number) => r() < p;
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const shuffle = <T,>(list: T[]) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const weighted = <T,>(pairs: [T, number][]) => {
    let x = r() * pairs.reduce((s, [, w]) => s + w, 0);
    for (const [v, w] of pairs) if ((x -= w) < 0) return v;
    return pairs[0][0];
  };
  const deck = <T,>(list: T[]) => {
    let cards: T[] = [];
    return () => {
      if (!cards.length) cards = shuffle(list);
      return cards.pop()!;
    };
  };
  const nextStatus = deck(STATUS);
  const nextCaption = deck(CAPTIONS);
  const nextShort = deck(SHORT);
  const nextLong = deck(LONG);
  const nextTagged = deck(TAGGED);
  const nextTimeline = deck(TIMELINE);
  const nextShare = deck(SHARE);
  const nextComment = deck(COMMENTS);
  const nextPhotoComment = deck(PHOTO_COMMENTS);
  const nextReply = deck(REPLIES);
  const nextPhoto = deck(PICSUM);
  const reaction = () => weighted<string>([["like", 60], ["love", 24], ["care", 4], ["haha", 7], ["wow", 2], ["sad", 2], ["angry", 1]]);

  await cleanup();

  const people = (await run("select id, email from users")).rows.map((u) => ({ id: u.id as string, email: u.email as string }));
  const riley = people.find((p) => p.email === TEST_EMAIL)!;
  const friends = new Map(people.map((p) => [p.id, [] as string[]]));
  for (const f of (await run("select user_a, user_b from friendships")).rows) {
    friends.get(f.user_a as string)!.push(f.user_b as string);
    friends.get(f.user_b as string)!.push(f.user_a as string);
  }

  const plans: Plan[] = [];
  const age = () => Math.floor(Math.pow(r(), 1.7) * 26 * DAY) + int(3, 50) * MIN;
  const add = (p: Partial<Plan> & { author: string }) => {
    const plan: Plan = {
      id: randomUUID(),
      target: null,
      text: null,
      background: null,
      feeling: null,
      audience: weighted([["friends", 7], ["public", 3]]),
      photos: 0,
      tags: [],
      shared: null,
      at: now - age(),
      media: [],
      ...p,
    };
    plans.push(plan);
    return plan;
  };

  for (const person of people) {
    const pals = friends.get(person.id)!;
    const count = person.id === riley.id ? 6 : int(2, 5);
    for (let i = 0; i < count; i++) {
      const kind = weighted([["text", 24], ["photo", 30], ["album", 12], ["background", 10], ["long", 5], ["tagged", pals.length ? 11 : 0], ["feeling", 8]]);
      if (kind === "text") add({ author: person.id, text: nextStatus(), audience: chance(0.04) ? "only_me" : weighted([["friends", 7], ["public", 3]]) });
      if (kind === "photo") add({ author: person.id, text: nextCaption() || null, photos: 1 });
      if (kind === "album") add({ author: person.id, text: nextCaption() || null, photos: int(2, 7) });
      if (kind === "background") add({ author: person.id, text: nextShort(), background: pick(r, BACKGROUNDS).key });
      if (kind === "long") add({ author: person.id, text: nextLong(), photos: chance(0.3) ? 1 : 0 });
      if (kind === "tagged") add({ author: person.id, text: nextTagged(), tags: shuffle(pals).slice(0, int(1, 3)), photos: chance(0.7) ? int(1, 3) : 0 });
      if (kind === "feeling") add({ author: person.id, text: chance(0.5) ? nextStatus() : nextCaption() || null, feeling: pick(r, FEELINGS)[0], photos: chance(0.4) ? 1 : 0 });
    }
  }

  const rileyFriends = friends.get(riley.id)!;
  if (rileyFriends.length) {
    const theirs = shuffle(plans.filter((p) => rileyFriends.includes(p.author) && p.audience !== "only_me"));
    [4, 37, 130, 300].forEach((m, i) => theirs[i] && (theirs[i].at = now - m * MIN));
    add({ author: pick(r, rileyFriends), target: riley.id, text: nextTimeline(), audience: "friends", at: now - int(3, 20) * HOUR });
    add({ author: pick(r, rileyFriends), target: riley.id, text: nextTimeline(), audience: "friends", photos: 1, at: now - int(2, 6) * DAY });
    const tagger = add({ author: pick(r, rileyFriends), text: nextTagged(), photos: 2, audience: "friends", at: now - int(5, 30) * HOUR });
    tagger.tags = [riley.id, ...shuffle(friends.get(tagger.author)!.filter((id) => id !== riley.id)).slice(0, 1)];
  }
  for (let i = 0; i < 8; i++) {
    const author = pick(r, people).id;
    const pals = friends.get(author)!;
    if (pals.length) add({ author, target: pick(r, pals), text: nextTimeline(), audience: "friends", at: now - age() - 2 * HOUR });
  }

  const originals = plans.filter((p) => p.audience === "public" && !p.target);
  for (let i = 0; i < 14 && originals.length; i++) {
    const original = pick(r, originals);
    const sharers = friends.get(original.author)!;
    if (!sharers.length) continue;
    const at = Math.min(now - int(2, 30) * MIN, original.at + int(1, 48) * HOUR);
    add({ author: pick(r, sharers), text: nextShare() || null, shared: original.id, audience: "friends", at });
  }

  const downloads = plans.flatMap((p) => Array.from({ length: p.photos }, () => p));
  await inPool(downloads, 6, async (plan) => {
    for (let attempt = 0; attempt < 4; attempt++) {
      const [w, h] = plan.photos === 1 ? pick(r, SIZES) : [1080, 1080];
      const buf = await fetchCached(`https://picsum.photos/id/${nextPhoto()}/${w}/${h}`);
      if (!buf) continue;
      plan.media.push((await saveImage(buf, plan.author, { folder: "seed" })).id);
      return;
    }
  });

  const statements: InStatement[] = [];
  const ordered = [...plans.filter((p) => !p.shared), ...plans.filter((p) => p.shared)];
  for (const p of ordered) {
    statements.push({
      sql: `insert into posts (id, author_id, target_id, kind, text, background, feeling, audience, shared_post_id, created_at)
            values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [p.id, p.author, p.target, p.shared ? "share" : "status", p.text, p.background, p.feeling, p.audience, p.shared, p.at],
    });
    p.media.forEach((m, i) => statements.push({ sql: "insert into post_media (post_id, media_id, position) values (?, ?, ?)", args: [p.id, m, i] }));
    p.tags.forEach((u) => statements.push({ sql: "insert into post_tags (post_id, user_id) values (?, ?)", args: [p.id, u] }));
  }

  type Note = { type: string; actor: string; post: string; comment: string | null; at: number };
  const notes: Note[] = [];
  const later = (from: number, max: number) => from + Math.floor(Math.max(0, Math.min(max, now - from - 5000)) * Math.pow(r(), 1.6));
  const commentCount = () => weighted([[0, 22], [1, 20], [2, 18], [3, 14], [4, 10], [5, 7], [7, 5], [10, 4]]);

  for (const p of plans) {
    const pals = friends.get(p.author)!;
    const crowd = shuffle(pals);
    const reactors = crowd.slice(0, Math.floor(crowd.length * Math.pow(r(), 1.4) * (p.author === riley.id ? 0.9 : 0.7)));
    for (const user of reactors) {
      const at = later(p.at, 2 * DAY);
      statements.push({ sql: "insert into reactions (post_id, user_id, type, created_at) values (?, ?, ?, ?)", args: [p.id, user, reaction(), at] });
      if (p.author === riley.id) notes.push({ type: "post_reaction", actor: user, post: p.id, comment: null, at });
    }

    const n = p.audience === "only_me" ? 0 : commentCount();
    for (let i = 0; i < n && crowd.length; i++) {
      const id = randomUUID();
      const author = pick(r, crowd);
      const at = later(p.at + 2 * MIN, 2 * DAY);
      const text = p.media.length && chance(0.5) ? nextPhotoComment() : nextComment();
      statements.push({ sql: "insert into comments (id, post_id, author_id, text, created_at) values (?, ?, ?, ?, ?)", args: [id, p.id, author, text, at] });
      if (p.author === riley.id) notes.push({ type: "post_comment", actor: author, post: p.id, comment: id, at });
      const likers = shuffle(crowd.filter((u) => u !== author)).slice(0, chance(0.5) ? int(1, 6) : 0);
      for (const user of likers) {
        const likedAt = later(at, DAY);
        statements.push({
          sql: "insert into comment_reactions (comment_id, user_id, type, created_at) values (?, ?, ?, ?)",
          args: [id, user, weighted([["like", 80], ["love", 12], ["haha", 8]]), likedAt],
        });
        if (author === riley.id) notes.push({ type: "comment_reaction", actor: user, post: p.id, comment: id, at: likedAt });
      }
      if (!chance(0.35)) continue;
      for (let j = 0, replies = int(1, 3); j < replies; j++) {
        const replier = chance(0.5) ? p.author : pick(r, crowd);
        const replyId = randomUUID();
        const replyAt = later(at + MIN, DAY);
        statements.push({
          sql: "insert into comments (id, post_id, parent_id, author_id, text, created_at) values (?, ?, ?, ?, ?, ?)",
          args: [replyId, p.id, id, replier, replier === p.author ? nextReply() : nextComment(), replyAt],
        });
        if (author === riley.id && replier !== riley.id) notes.push({ type: "comment_reply", actor: replier, post: p.id, comment: replyId, at: replyAt });
      }
    }

    if (p.tags.includes(riley.id)) notes.push({ type: "tag", actor: p.author, post: p.id, comment: null, at: p.at });
    if (p.target === riley.id) notes.push({ type: "timeline_post", actor: p.author, post: p.id, comment: null, at: p.at });
    if (p.shared && plans.find((o) => o.id === p.shared)?.author === riley.id) notes.push({ type: "share", actor: p.author, post: p.id, comment: null, at: p.at });
  }

  const visible = shuffle(plans.filter((p) => p.author !== riley.id && rileyFriends.includes(p.author) && p.audience !== "only_me"));
  visible.slice(0, 4).forEach((p) => statements.push({ sql: "insert into saved (user_id, post_id, saved_at) values (?, ?, ?)", args: [riley.id, p.id, later(p.at, DAY)] }));

  const recent = notes.filter((n) => n.actor !== riley.id).sort((a, b) => b.at - a.at).slice(0, 24);
  for (const n of recent) {
    const ago = now - n.at;
    statements.push({
      sql: `insert into notifications (id, user_id, actor_id, type, post_id, comment_id, created_at, seen_at, read_at)
            values (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [randomUUID(), riley.id, n.actor, n.type, n.post, n.comment, n.at, ago > 3 * HOUR ? n.at + HOUR : null, ago > DAY ? n.at + 2 * HOUR : null],
    });
  }

  await chunks(statements);

  const chats: InStatement[] = [];
  const nextChat = deck(CHATS);
  const chat = async (a: string, b: string, end: number, unread = false) => {
    const script = nextChat();
    const lastWho = script[script.length - 1][0];
    const members = unread ? (lastWho === 0 ? [b, a] : [a, b]) : chance(0.5) ? [a, b] : [b, a];
    const times: number[] = [];
    for (let i = script.length - 1, t = end; i >= 0; i--, t -= int(1, 9) * MIN + int(0, 59_000)) times[i] = t;
    const id = randomUUID();
    chats.push({ sql: "insert into threads (id, created_at, last_message_at) values (?, ?, ?)", args: [id, times[0], end] });
    for (const [i, [who, text]] of script.entries()) {
      const buf = text === "PHOTO" ? await fetchCached(`https://picsum.photos/id/${nextPhoto()}/1080/810`) : null;
      const media = buf ? (await saveImage(buf, members[who], { folder: "seed" })).id : null;
      if (text === "PHOTO" && !media) continue;
      const kind = media ? "photo" : text === "LIKE" ? "like" : "text";
      chats.push({
        sql: "insert into messages (id, thread_id, sender_id, kind, text, media_id, created_at) values (?, ?, ?, ?, ?, ?, ?)",
        args: [randomUUID(), id, members[who], kind, kind === "text" ? text : null, media, times[i]],
      });
    }
    for (const user of members) {
      const own = Math.max(0, ...script.map(([who], i) => (members[who] === user ? times[i] : 0)));
      const read = user === members[lastWho] || (!(unread && user === a) && (user === a || chance(0.75)));
      chats.push({ sql: "insert into thread_members (thread_id, user_id, last_read_at) values (?, ?, ?)", args: [id, user, read ? Math.min(now, end + int(1, 20) * MIN) : own] });
    }
  };

  const ages = [2 * MIN, 14 * MIN, 47 * MIN, 3 * HOUR, 9 * HOUR, 26 * HOUR, 2 * DAY, 4 * DAY, 8 * DAY, 15 * DAY, 23 * DAY, 38 * DAY];
  const pals = shuffle(rileyFriends).slice(0, ages.length);
  for (const [i, pal] of pals.entries()) await chat(riley.id, pal, now - ages[i] - int(0, 9) * MIN, i < 3);
  const pairs = new Set<string>();
  for (let i = 0; i < 30; i++) {
    const a = pick(r, people).id;
    const others = friends.get(a)!.filter((id) => id !== riley.id);
    if (a === riley.id || !others.length) continue;
    const b = pick(r, others);
    const key = [a, b].sort().join();
    if (pairs.has(key)) continue;
    pairs.add(key);
    await chat(a, b, now - age() - 5 * MIN);
  }
  await chunks(chats);

  const stories: InStatement[] = [];
  const nextStoryText = deck(STORY_TEXT);
  const tellers = shuffle(rileyFriends).slice(0, 9);
  for (const [i, author] of tellers.entries()) {
    let at = now - int(5, 20) * HOUR - int(0, 59) * MIN;
    for (let k = 0, n = int(1, 3); k < n; k++, at += int(20, 80) * MIN) {
      const id = randomUUID();
      const buf = chance(0.6) ? await fetchCached(`https://picsum.photos/id/${nextPhoto()}/1080/1920`) : null;
      const media = buf ? (await saveImage(buf, author, { folder: "seed" })).id : null;
      stories.push({
        sql: "insert into stories (id, author_id, media_id, text, background, created_at, expires_at) values (?, ?, ?, ?, ?, ?, ?)",
        args: [id, author, media, media ? null : nextStoryText(), media ? null : pick(r, BACKGROUNDS).key, at, at + DAY],
      });
      if (i >= 6 || (i === 5 && k === 0)) {
        stories.push({ sql: "insert into story_views (story_id, viewer_id, viewed_at) values (?, ?, ?)", args: [id, riley.id, Math.min(now, at + int(5, 60) * MIN)] });
      }
    }
  }
  await chunks(stories);

  const photos = plans.reduce((s, p) => s + p.media.length, 0);
  console.log(
    `Seeded ${plans.length} posts with ${photos} photos, plus reactions, comments, ${recent.length} notifications for Riley, ${pals.length + pairs.size} chats and ${tellers.length} people's stories.`,
  );
}

main();
