import "server-only";
import { randomUUID } from "node:crypto";
import type { Row } from "@libsql/client";
import { run } from "./db";
import { mediaUrl } from "./media";
import { FRIENDS_OF_VIEWER, type Photo } from "./posts";
import { CARD_COLUMNS, toCard, type UserCard } from "./users";

export const STORY_LIFE = 24 * 60 * 60 * 1000;

export type Story = {
  id: string;
  authorId: string;
  photo: Photo | null;
  text: string | null;
  background: string | null;
  createdAt: number;
  seen: boolean;
  views: number;
};

export type StoryAuthor = { user: UserCard; stories: Story[]; unseen: boolean; latest: number };

const ACTIVE = "s.expires_at > strftime('%s', 'now') * 1000";
const VISIBLE = `(s.author_id = ?1 or s.author_id in ${FRIENDS_OF_VIEWER})`;
const NOT_MUTED = "not exists (select 1 from story_mutes sm where sm.user_id = ?1 and sm.muted_id = s.author_id)";
const USER = CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ");

const toStory = (r: Row): Story => ({
  id: r.sid as string,
  authorId: r.author_id as string,
  photo: r.media_id && r.width != null ? { id: r.media_id as string, url: mediaUrl(r.media_id as string)!, width: Number(r.width), height: Number(r.height) } : null,
  text: (r.text as string | null) || null,
  background: (r.background as string | null) || null,
  createdAt: Number(r.created_at),
  seen: Boolean(r.seen),
  views: Number(r.views),
});

export async function storyTray(viewerId: string): Promise<StoryAuthor[]> {
  const { rows } = await run(
    `select s.id as sid, s.author_id, s.media_id, s.text, s.background, s.created_at, md.width, md.height, ${USER},
       exists (select 1 from story_views v where v.story_id = s.id and v.viewer_id = ?1) as seen,
       (select count(*) from story_views v where v.story_id = s.id and v.viewer_id != s.author_id) as views
     from stories s join users u on u.id = s.author_id left join media md on md.id = s.media_id
     where ${ACTIVE} and ${VISIBLE} and ${NOT_MUTED}
     order by s.created_at asc`,
    [viewerId],
  );
  const authors = new Map<string, StoryAuthor>();
  for (const r of rows) {
    const story = toStory(r);
    let a = authors.get(story.authorId);
    if (!a) authors.set(story.authorId, (a = { user: toCard(r), stories: [], unseen: false, latest: 0 }));
    a.stories.push(story);
    a.unseen ||= !story.seen;
    a.latest = Math.max(a.latest, story.createdAt);
  }
  const mine = (a: StoryAuthor) => Number(a.user.id === viewerId);
  return [...authors.values()].sort((a, b) => mine(b) - mine(a) || Number(b.unseen) - Number(a.unseen) || b.latest - a.latest);
}

export async function unseenStoryAuthors(viewerId: string) {
  const { rows } = await run(
    `select distinct s.author_id from stories s where ${ACTIVE} and ${VISIBLE} and ${NOT_MUTED}
     and not exists (select 1 from story_views v where v.story_id = s.id and v.viewer_id = ?1)`,
    [viewerId],
  );
  return new Set(rows.map((r) => r.author_id as string));
}

export async function storyAuthor(storyId: string, viewerId: string) {
  const { rows } = await run(`select s.author_id from stories s where s.id = ?2 and ${ACTIVE} and ${VISIBLE}`, [viewerId, storyId]);
  return (rows[0]?.author_id as string | undefined) ?? null;
}

export async function createStory(s: { authorId: string; mediaId?: string | null; text?: string | null; background?: string | null }) {
  const id = randomUUID();
  const at = Date.now();
  await run("insert into stories (id, author_id, media_id, text, background, created_at, expires_at) values (?, ?, ?, ?, ?, ?, ?)", [
    id,
    s.authorId,
    s.mediaId ?? null,
    s.text ?? null,
    s.background ?? null,
    at,
    at + STORY_LIFE,
  ]);
  return id;
}

export async function markViewed(storyId: string, viewerId: string) {
  if (!(await storyAuthor(storyId, viewerId))) return;
  await run("insert or ignore into story_views (story_id, viewer_id, viewed_at) values (?, ?, ?)", [storyId, viewerId, Date.now()]);
}

export async function storyViewers(storyId: string, authorId: string) {
  const { rows } = await run(
    `select ${USER} from story_views v join users u on u.id = v.viewer_id join stories s on s.id = v.story_id
     where v.story_id = ? and s.author_id = ? and v.viewer_id != s.author_id order by v.viewed_at desc`,
    [storyId, authorId],
  );
  return rows.map(toCard);
}

export async function archivedStories(userId: string) {
  const { rows } = await run(
    `select s.id as sid, s.author_id, s.media_id, s.text, s.background, s.created_at, md.width, md.height, 1 as seen,
       (select count(*) from story_views v where v.story_id = s.id and v.viewer_id != s.author_id) as views
     from stories s left join media md on md.id = s.media_id where s.author_id = ? order by s.created_at desc`,
    [userId],
  );
  return rows.map(toStory);
}

export async function setStoryMute(userId: string, mutedId: string, on: boolean) {
  if (userId === mutedId) return false;
  if (on) await run("insert or ignore into story_mutes (user_id, muted_id, muted_at) select ?, id, ? from users where id = ?", [userId, Date.now(), mutedId]);
  else await run("delete from story_mutes where user_id = ? and muted_id = ?", [userId, mutedId]);
  return true;
}

export async function mutedStoryPeople(userId: string) {
  const { rows } = await run(`select ${USER} from story_mutes sm join users u on u.id = sm.muted_id where sm.user_id = ? order by sm.muted_at desc`, [userId]);
  return rows.map(toCard);
}

export async function deleteStory(storyId: string, authorId: string) {
  const { rowsAffected } = await run("delete from stories where id = ? and author_id = ?", [storyId, authorId]);
  return rowsAffected > 0;
}
