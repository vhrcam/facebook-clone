import "server-only";
import { createClient, type InStatement, type InValue } from "@libsql/client";

const db = createClient({ url: process.env.DATABASE_URL || "file:local.db" });

const TABLES = [
  `create table if not exists users (
    id text primary key, email text not null unique, password_hash text not null,
    first_name text not null, last_name text not null, username text not null unique,
    birthday text not null, gender text not null,
    avatar_id text, cover_id text, bio text, work text, school text, city text, hometown text,
    relationship text, partner_id text, relationship_since text,
    theme text not null default 'light', default_audience text not null default 'friends',
    last_active_at integer, created_at integer not null)`,
  `create table if not exists sessions (
    id text primary key, user_id text not null references users(id) on delete cascade,
    expires_at integer not null, created_at integer not null)`,
  `create index if not exists sessions_user on sessions (user_id)`,

  `create table if not exists friendships (
    user_a text not null references users(id) on delete cascade,
    user_b text not null references users(id) on delete cascade,
    created_at integer not null, primary key (user_a, user_b))`,
  `create index if not exists friendships_b on friendships (user_b)`,
  `create table if not exists friend_requests (
    from_id text not null references users(id) on delete cascade,
    to_id text not null references users(id) on delete cascade,
    created_at integer not null, primary key (from_id, to_id))`,
  `create index if not exists friend_requests_to on friend_requests (to_id, created_at)`,
  `create table if not exists dismissed_suggestions (
    user_id text not null references users(id) on delete cascade,
    other_id text not null references users(id) on delete cascade,
    created_at integer not null, primary key (user_id, other_id))`,

  `create table if not exists media (
    id text primary key, owner_id text not null references users(id) on delete cascade,
    path text not null, mime text not null, width integer not null, height integer not null,
    created_at integer not null)`,
  `create index if not exists media_owner on media (owner_id, created_at)`,

  `create table if not exists posts (
    id text primary key, author_id text not null references users(id) on delete cascade,
    target_id text references users(id) on delete cascade, kind text not null default 'status',
    text text, background text, feeling text, audience text not null default 'friends',
    shared_post_id text references posts(id) on delete set null,
    created_at integer not null, edited_at integer)`,
  `create index if not exists posts_author on posts (author_id, created_at)`,
  `create index if not exists posts_target on posts (target_id, created_at)`,
  `create index if not exists posts_created on posts (created_at)`,
  `create index if not exists posts_shared on posts (shared_post_id)`,
  `create table if not exists post_media (
    post_id text not null references posts(id) on delete cascade,
    media_id text not null references media(id) on delete cascade,
    position integer not null, primary key (post_id, position))`,
  `create index if not exists post_media_media on post_media (media_id)`,
  `create table if not exists post_tags (
    post_id text not null references posts(id) on delete cascade,
    user_id text not null references users(id) on delete cascade, primary key (post_id, user_id))`,
  `create index if not exists post_tags_user on post_tags (user_id)`,
  `create table if not exists reactions (
    post_id text not null references posts(id) on delete cascade,
    user_id text not null references users(id) on delete cascade,
    type text not null, created_at integer not null, primary key (post_id, user_id))`,
  `create table if not exists comments (
    id text primary key, post_id text not null references posts(id) on delete cascade,
    parent_id text references comments(id) on delete cascade,
    author_id text not null references users(id) on delete cascade,
    text text, media_id text references media(id) on delete set null,
    created_at integer not null, edited_at integer)`,
  `create index if not exists comments_post on comments (post_id, created_at)`,
  `create index if not exists comments_parent on comments (parent_id)`,
  `create table if not exists comment_reactions (
    comment_id text not null references comments(id) on delete cascade,
    user_id text not null references users(id) on delete cascade,
    type text not null, created_at integer not null, primary key (comment_id, user_id))`,
  `create table if not exists saved (
    user_id text not null references users(id) on delete cascade,
    post_id text not null references posts(id) on delete cascade,
    saved_at integer not null, primary key (user_id, post_id))`,
  `create table if not exists hidden_posts (
    user_id text not null references users(id) on delete cascade,
    post_id text not null references posts(id) on delete cascade,
    hidden_at integer not null, primary key (user_id, post_id))`,

  `create table if not exists stories (
    id text primary key, author_id text not null references users(id) on delete cascade,
    media_id text references media(id) on delete cascade, text text, background text,
    created_at integer not null, expires_at integer not null)`,
  `create index if not exists stories_author on stories (author_id, created_at)`,
  `create table if not exists story_views (
    story_id text not null references stories(id) on delete cascade,
    viewer_id text not null references users(id) on delete cascade,
    viewed_at integer not null, primary key (story_id, viewer_id))`,

  `create table if not exists threads (
    id text primary key, created_at integer not null, last_message_at integer not null)`,
  `create table if not exists thread_members (
    thread_id text not null references threads(id) on delete cascade,
    user_id text not null references users(id) on delete cascade,
    last_read_at integer not null default 0, primary key (thread_id, user_id))`,
  `create index if not exists thread_members_user on thread_members (user_id)`,
  `create table if not exists messages (
    id text primary key, thread_id text not null references threads(id) on delete cascade,
    sender_id text not null references users(id) on delete cascade,
    kind text not null default 'text', text text, media_id text references media(id) on delete set null,
    story_id text references stories(id) on delete set null, created_at integer not null)`,
  `create index if not exists messages_thread on messages (thread_id, created_at)`,

  `create table if not exists notifications (
    id text primary key, user_id text not null references users(id) on delete cascade,
    actor_id text not null references users(id) on delete cascade, type text not null,
    post_id text references posts(id) on delete cascade,
    comment_id text references comments(id) on delete cascade,
    created_at integer not null, seen_at integer, read_at integer)`,
  `create index if not exists notifications_user on notifications (user_id, created_at)`,

  `create table if not exists recent_searches (
    id text primary key, user_id text not null references users(id) on delete cascade,
    query text, target_id text references users(id) on delete cascade, searched_at integer not null)`,
  `create index if not exists recent_searches_user on recent_searches (user_id, searched_at)`,

  `create table if not exists groups (
    id text primary key, slug text not null unique, name text not null,
    privacy text not null default 'public', description text,
    cover_id text references media(id) on delete set null,
    created_by text references users(id) on delete set null, created_at integer not null)`,
  `create table if not exists group_members (
    group_id text not null references groups(id) on delete cascade,
    user_id text not null references users(id) on delete cascade,
    role text not null default 'member', joined_at integer not null, visited_at integer,
    primary key (group_id, user_id))`,
  `create index if not exists group_members_user on group_members (user_id)`,
  `create table if not exists group_requests (
    group_id text not null references groups(id) on delete cascade,
    user_id text not null references users(id) on delete cascade,
    created_at integer not null, primary key (group_id, user_id))`,
  `create table if not exists group_invites (
    group_id text not null references groups(id) on delete cascade,
    user_id text not null references users(id) on delete cascade,
    inviter_id text not null references users(id) on delete cascade,
    created_at integer not null, primary key (group_id, user_id))`,

  `create table if not exists listings (
    id text primary key, seller_id text not null references users(id) on delete cascade,
    title text not null, price integer not null default 0, category text not null,
    condition text not null default 'used_good', description text, location text,
    status text not null default 'active', created_at integer not null, updated_at integer)`,
  `create index if not exists listings_created on listings (created_at)`,
  `create index if not exists listings_seller on listings (seller_id, created_at)`,
  `create index if not exists listings_category on listings (category, created_at)`,
  `create table if not exists listing_photos (
    listing_id text not null references listings(id) on delete cascade,
    media_id text not null references media(id) on delete cascade,
    position integer not null, primary key (listing_id, position))`,
  `create table if not exists saved_listings (
    user_id text not null references users(id) on delete cascade,
    listing_id text not null references listings(id) on delete cascade,
    saved_at integer not null, primary key (user_id, listing_id))`,

  `create table if not exists events (
    id text primary key, host_id text not null references users(id) on delete cascade,
    name text not null, description text, location text, online integer not null default 0,
    starts_at integer not null, ends_at integer, privacy text not null default 'public',
    cover_id text references media(id) on delete set null, created_at integer not null)`,
  `create index if not exists events_starts on events (starts_at)`,
  `create index if not exists events_host on events (host_id, starts_at)`,
  `create table if not exists event_responses (
    event_id text not null references events(id) on delete cascade,
    user_id text not null references users(id) on delete cascade,
    status text not null, responded_at integer not null, primary key (event_id, user_id))`,
  `create index if not exists event_responses_user on event_responses (user_id)`,
  `create table if not exists event_invites (
    event_id text not null references events(id) on delete cascade,
    user_id text not null references users(id) on delete cascade,
    inviter_id text not null references users(id) on delete cascade,
    created_at integer not null, primary key (event_id, user_id))`,

  `create table if not exists ads (
    id text primary key, advertiser text not null, color text not null, text text not null,
    headline text not null, domain text not null, cta text not null,
    media_id text references media(id) on delete set null,
    likes integer not null default 0, comments integer not null default 0, shares integer not null default 0,
    created_at integer not null)`,
  `create table if not exists hidden_ads (
    user_id text not null references users(id) on delete cascade,
    ad_id text not null references ads(id) on delete cascade,
    hidden_at integer not null, primary key (user_id, ad_id))`,
  `create table if not exists profile_hidden (
    user_id text not null references users(id) on delete cascade,
    post_id text not null references posts(id) on delete cascade,
    hidden_at integer not null, primary key (user_id, post_id))`,

  `create table if not exists friend_lists (
    id text primary key, owner_id text not null references users(id) on delete cascade,
    name text not null, kind text not null default 'custom', created_at integer not null)`,
  `create index if not exists friend_lists_owner on friend_lists (owner_id)`,
  `create table if not exists friend_list_members (
    list_id text not null references friend_lists(id) on delete cascade,
    user_id text not null references users(id) on delete cascade,
    added_at integer not null, primary key (list_id, user_id))`,
  `create table if not exists problem_reports (
    id text primary key, user_id text not null references users(id) on delete cascade,
    text text not null, page text, created_at integer not null)`,
  `create table if not exists reports (
    id text primary key, reporter_id text not null references users(id) on delete cascade,
    kind text not null, target_id text not null, reason text not null, created_at integer not null)`,
  `create table if not exists story_mutes (
    user_id text not null references users(id) on delete cascade,
    muted_id text not null references users(id) on delete cascade,
    muted_at integer not null, primary key (user_id, muted_id))`,

  `create table if not exists pages (
    id text primary key, slug text not null unique, name text not null, category text not null, bio text,
    owner_id text not null references users(id) on delete cascade,
    avatar_id text references media(id) on delete set null, cover_id text references media(id) on delete set null,
    website text, phone text, email text, address text, hours text, price text, created_at integer not null)`,
  `create index if not exists pages_owner on pages (owner_id)`,
  `create table if not exists page_follows (
    page_id text not null references pages(id) on delete cascade,
    user_id text not null references users(id) on delete cascade,
    created_at integer not null, primary key (page_id, user_id))`,
  `create index if not exists page_follows_user on page_follows (user_id)`,
  `create table if not exists page_invites (
    page_id text not null references pages(id) on delete cascade,
    user_id text not null references users(id) on delete cascade,
    inviter_id text not null references users(id) on delete cascade,
    created_at integer not null, primary key (page_id, user_id))`,

  `create table if not exists saved_collections (
    id text primary key, owner_id text not null references users(id) on delete cascade,
    name text not null, created_at integer not null)`,
  `create index if not exists saved_collections_owner on saved_collections (owner_id)`,
  `create table if not exists saved_collection_items (
    collection_id text not null references saved_collections(id) on delete cascade,
    post_id text not null references posts(id) on delete cascade,
    added_at integer not null, primary key (collection_id, post_id))`,
  `create table if not exists calls (
    id text primary key, thread_id text not null references threads(id) on delete cascade,
    caller_id text not null references users(id) on delete cascade, video integer not null default 0,
    status text not null default 'ringing', created_at integer not null, answered_at integer, ended_at integer)`,
  `create index if not exists calls_thread on calls (thread_id, created_at)`,
  `create table if not exists ad_responses (
    id text primary key, ad_id text not null references ads(id) on delete cascade,
    user_id text not null references users(id) on delete cascade,
    kind text not null, data text not null, created_at integer not null)`,
  `create index if not exists ad_responses_user on ad_responses (user_id, ad_id)`,
  `create table if not exists live_videos (
    id text primary key, user_id text not null references users(id) on delete cascade,
    post_id text unique references posts(id) on delete cascade,
    status text not null default 'live', started_at integer not null, ended_at integer,
    peak_viewers integer not null default 0, replay_id text references media(id) on delete set null)`,
  `create index if not exists live_videos_status on live_videos (status, started_at)`,
  `create table if not exists live_viewers (
    live_id text not null references live_videos(id) on delete cascade,
    peer_id text not null, user_id text not null references users(id) on delete cascade,
    joined_at integer not null, left_at integer, primary key (live_id, peer_id))`,
];

const COLUMNS: [table: string, column: string, definition: string][] = [
  ["messages", "story_id", "text references stories(id) on delete set null"],
  ["posts", "group_id", "text references groups(id) on delete cascade"],
  ["notifications", "group_id", "text references groups(id) on delete cascade"],
  ["threads", "is_group", "integer not null default 0"],
  ["threads", "name", "text"],
  ["threads", "photo_id", "text references media(id) on delete set null"],
  ["messages", "target_id", "text references users(id) on delete set null"],
  ["messages", "listing_id", "text references listings(id) on delete set null"],
  ["notifications", "event_id", "text references events(id) on delete cascade"],
  ["media", "duration", "integer"],
  ["media", "poster_id", "text references media(id) on delete set null"],
  ["thread_members", "archived_at", "integer"],
  ["thread_members", "muted_until", "integer"],
  ["thread_members", "cleared_at", "integer"],
  ["posts", "page_id", "text references pages(id) on delete cascade"],
  ["notifications", "page_id", "text references pages(id) on delete cascade"],
  ["posts", "place_id", "text references pages(id) on delete set null"],
  ["posts", "life_event", "text"],
  ["messages", "sticker", "text"],
  ["comments", "sticker", "text"],
  ["messages", "call_id", "text references calls(id) on delete set null"],
  ["messages", "gif", "text"],
  ["comments", "gif", "text"],
  ["recent_searches", "page_id", "text references pages(id) on delete cascade"],
  ["recent_searches", "group_id", "text references groups(id) on delete cascade"],
  ["ads", "experience", "text"],
  ["users", "memory_notifications", "integer not null default 1"],
  ["notifications", "removed_at", "integer"],
];

const LATE_INDEXES = [`create index if not exists posts_group on posts (group_id, created_at)`, `create index if not exists posts_page on posts (page_id, created_at)`];

async function addMissingColumns() {
  for (const [table, column, definition] of COLUMNS) {
    const { rows } = await db.execute(`pragma table_info(${table})`);
    if (!rows.some((r) => r.name === column)) await db.execute(`alter table ${table} add column ${column} ${definition}`);
  }
  await db.batch(LATE_INDEXES, "write");
}

let ready: Promise<unknown> | undefined;

function setup() {
  ready ??= (async () => {
    await db.execute("pragma journal_mode = wal");
    await db.execute("pragma busy_timeout = 5000");
    await db.execute("pragma foreign_keys = on");
    await db.batch(TABLES, "write");
    await addMissingColumns();
  })();
  return ready;
}

export async function run(sql: string, args: InValue[] = []) {
  await setup();
  return db.execute({ sql, args });
}

export async function batch(statements: InStatement[]) {
  await setup();
  return db.batch(statements, "write");
}

export const placeholders = (n: number) => Array.from({ length: n }, () => "?").join(", ");
