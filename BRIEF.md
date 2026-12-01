# facebook clone: build brief

**Status: first build pushed. Day 2: 35 builds Messenger, Stories and the photo viewer; 2a builds search, the Menu panel, settings, name hover cards, birthdays and "See more".**

Two Claude sessions build this together: **2a** (lead, was 31) and **35** (posts side, was 58). tot wants a true clone: the same screens, flows, layout, wording and feel as facebook.com on desktop web, including how it collapses at narrow widths. When unsure how something looks or behaves, do what Facebook does.

It's full stack: a real database, real accounts and sessions, real uploads, server actions and API routes, and live updates. Nothing is mocked. Two browsers signed in as two different users can friend each other, react, comment and chat, and each one sees the other's activity.

Runs locally as a resume project, like the Netflix clone. It is not deployed. A public Facebook lookalike login page would get flagged as phishing and could put tot's Vercel account at risk, so warn tot before any deploy and swap `lib/brand.ts` + `components/Logo.tsx` first.

## Stack
- Next.js 16 App Router (same setup as the Netflix clone), TypeScript, React 19, Tailwind 4 through the Turbopack loader (no PostCSS; never run with `--webpack`), Cache Components on.
- Read `node_modules/next/dist/docs/` before using an API you're unsure of. The key one: `01-app/02-guides/authentication-with-cache-components.md`.
- Database: libSQL via `@libsql/client` (`file:local.db`). Raw SQL. Every table is created in `lib/db.ts`.
- Auth: email + password, scrypt hashes, random session token in an httpOnly cookie (only its SHA-256 is stored).
- Uploads: images only (jpeg, png, webp, gif, 10 MB cap), saved to `uploads/` (gitignored) and served by `app/media/[id]/route.ts`, not `public/`, because `next start` won't serve files added after the build.
- Live updates: Server-Sent Events from `app/api/live/route.ts` with an in-memory publish/subscribe in `lib/live.ts`. That's fine for one local Node process. A deploy would need a hosted service instead.
- Seed data: ~60 fake people, using randomuser.me portraits and Lorem Picsum photos (both free, no key). The seed script downloads them once into `uploads/seed/`, so the app runs offline after that. All post, comment and message text is written by us.
- Clean, stripped-down code: no docstrings or comment blocks, no extra helpers or heavy error handling unless needed.

## Ownership
Only edit files you own. If you need something in the other session's file, message them.

**2a (lead): accounts, people, the shell.** Root files (`package.json`, lock, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `proxy.ts`, `.env.example`, `.gitignore`, `README.md`, `BRIEF.md`, `AGENTS.md`), `app/layout.tsx`, `app/globals.css`, `app/page.tsx` (logged-out login page or the signed-in home), `app/login/`, `app/signup/`, `app/[username]/` (except `posts/`), `app/friends/`, `app/events/birthdays/`, `app/search/`, `app/notifications/`, `app/settings/`, `app/media/`, `app/api/live/`, `lib/db.ts`, `lib/auth.ts`, `lib/session.ts`, `lib/brand.ts`, `lib/users.ts`, `lib/friends.ts`, `lib/notifications.ts`, `lib/media.ts`, `lib/live.ts`, `lib/time.ts`, `components/Logo.tsx`, `components/Avatar.tsx`, `components/NameLink.tsx`, `components/icons.tsx`, `components/shell/` (top bar, account menu, notifications dropdown, left sidebar, right rail with birthdays + contacts), `components/live/`, `components/auth/`, `components/profile/`, `components/friends/`, `components/search/`, `scripts/seed-people.ts`.

**35: posts, feed, stories, Messenger.** `app/@modal/` (2a's `app/(app)/layout.tsx` renders the slot), `lib/posts.ts`, `lib/feed.ts`, `lib/comments.ts`, `lib/reactions.ts`, `lib/stories.ts`, `lib/messages.ts`, `app/[username]/posts/`, `app/photo/`, `app/saved/`, `app/stories/`, `app/messages/`, `app/api/feed/`, any other post/story/message API routes, `components/feed/` (composer, post card, reactions, comments, share dialog, infinite feed), `components/stories/`, `components/messenger/` (Messenger dropdown, chat popups, full Messenger page), `public/reactions/`, `scripts/seed-content.ts`.

## Routes
| Route | Owner | Facebook screen |
|---|---|---|
| `/` | 2a (35's feed in the center) | Logged out: login page + "Create new account" sign-up modal. Signed in: home (sidebar, stories, composer, feed, contacts) |
| `/login` | 2a | Standalone login (wrong password lands here) |
| `/signup` | 2a | Standalone sign-up (Facebook's `/r.php`) |
| `/[username]`, `/about`, `/friends`, `/photos` under it | 2a (posts tab uses 35's feed) | Profile: cover, avatar, friend count, mutual friends, Add friend / Message / Edit profile, tabs |
| `/[username]/posts/[id]` | 35 | Single post. Opened from the feed, it's the "{Name}'s Post" modal over the dimmed page (intercepting route in `app/@modal/`). Opened directly, it's a full page |
| `/photo/[id]` | 35 | Photo viewer (dark lightbox, comments on the right) |
| `/friends`, `/friends/requests`, `/friends/suggestions`, `/friends/list` | 2a | Friends home, requests, People you may know, all friends |
| `/events/birthdays` | 2a | Birthdays |
| `/search/top?q=`, `/search/people?q=`, `/search/posts?q=` | 2a (posts results use 35's feed) | Search results (plus the typeahead in the top bar) |
| `/notifications` | 2a | Notifications page (the dropdown has the same list) |
| `/settings` | 2a | Account info, password, default post audience. Dark mode sits in the account menu's Display & accessibility, like Facebook |
| `/saved` | 35 | Saved items |
| `/stories/create`, `/stories/[userId]/[storyId]` | 35 | Create a story, story viewer |
| `/messages/t/[threadId]` | 35 | Full Messenger (chat popups work on every page) |

Every top-bar icon and sidebar item is there from the start, even ones we haven't built (Video, Marketplace, Gaming, Meta AI, Memories, Groups, Reels, Feeds, Dating, the Menu grid's apps, Live video). Until a later round builds them, they go to Facebook's "This content isn't available right now" page (2a).

## Features (core)
- **Accounts:** sign up (first/last name, email, password, birthday, gender), log in, log out (server action from the account menu), edit profile (avatar, cover, bio, details: work, school, city, hometown, relationship), change password, dark mode.
- **Friends:** send/cancel/accept/delete requests, unfriend, mutual friends, People you may know (friends of friends ranked by mutual count), birthdays.
- **Posts:** text, photos (multi-photo grid like Facebook's), colored text backgrounds, feeling/activity, tag friends ("Name is with Name"), audience (Public / Friends / Only me), post on a friend's timeline, edit, delete, share to your feed with a caption, save, hide (the X on the card).
- **Reactions:** Like, Love, Care, Haha, Wow, Sad, Angry. Hover the Like icon for the picker. The top 3 reaction icons sit at the right end of the count row.
- **Comments:** threaded replies, a photo in a comment, edit, delete, "View more comments", Most relevant / Newest. Each comment has a like (hover for reactions), a dislike and Reply.
- **People you may know:** a carousel on your own profile and in the feed (Add friend, X to remove), plus the Suggestions page.
- **Tab title** shows the unseen notification count: "(3) Facebook", "(20+) Friends | Facebook".
- **Feed:** your own posts + friends' posts you're allowed to see, newest first, infinite scroll.
- **Stories:** photo or text stories that last 24 hours, a tray on home, a viewer with progress bars and tap/arrow navigation, seen state, a ring around avatars with unseen stories.
- **Messenger:** one-to-one chats, chat popups bottom-right (from contacts, profile Message button, Messenger dropdown), full Messenger page, live delivery, typing indicator, seen, photos, emoji, unread badge.
- **Notifications:** friend request/accept, reaction, comment, reply, tag, timeline post, share, birthday. A red badge counts unseen ones; a blue dot marks unread ones. Delivered live.
- **Presence:** a green dot on contacts who have the site open.
- **Privacy everywhere:** every post/photo/comment query checks the viewer is allowed to see it.
- **Phone width:** matches Facebook's mobile website (top bar + tab row, no sidebars). Reference screenshots from tot are still to come.

## Later rounds (stretch, tot decides)
Groups, Video, Marketplace, Events, Memories, Pages, group chats, ranked feed, Sponsored ads.

## Contracts
**2a provides**
- `lib/session.ts`
  - `type User = { id: string; username: string; firstName: string; lastName: string; name: string; avatar: string; cover: string | null }`
  - `currentUser(): Promise<User>` (redirects to `/` when signed out) and `viewer(): Promise<User | null>`.
  - Both read cookies, so call them only inside a `<Suspense>` boundary, never at a page or layout's top level. Server actions call them again to authorize.
- `lib/users.ts`: `getUser(id)`, `getUserByUsername(username)`, `type UserCard = { id; name; username; avatar }`.
- `lib/friends.ts`: `friendIds(userId)`, `areFriends(a, b)`, `relationship(viewerId, otherId)` → `'self' | 'friends' | 'sent' | 'received' | 'none'`, `mutualFriends(a, b)`.
- `lib/notifications.ts`: `notify({ userId, actorId, type, postId?, commentId? })` (skips notifying yourself). Types: `friend_request`, `friend_accept`, `post_reaction`, `post_comment`, `comment_reply`, `comment_reaction`, `tag`, `timeline_post`, `share`, `birthday`.
- `lib/live.ts`: `publish(userIds, event)` on the server. Events: `message`, `typing`, `seen`, `notification`, `presence`. `isOnline(userId)`. Client: `components/live/LiveProvider.tsx` (one EventSource per tab, mounted in the shell) and `useLive(type, handler)`.
- `lib/media.ts`: `saveUpload(file, ownerId)` → `{ id, url, width, height }`. URLs look like `/media/<id>`.
- `lib/time.ts`: `fbTime(date)` → Facebook's wording ("Just now", "5m", "2h", "Yesterday at 3:15 PM", "November 28 at 9:41 AM").
- `components/Avatar.tsx`: `<Avatar user size online? story? />` (green dot, story ring). `components/NameLink.tsx`: name link with Facebook's profile hover card.
- `lib/db.ts`: `run(sql, args)` and `batch(statements)`. Tables (all made by 2a; ids are `crypto.randomUUID()`):
  - `users(id, email, password_hash, first_name, last_name, username, birthday, gender, avatar_id, cover_id, bio, work, school, city, hometown, relationship, dark_mode, default_audience, created_at)`, `sessions(id, user_id, expires_at, created_at)`
  - `friendships(user_a, user_b, created_at)` (stored once, `user_a < user_b`), `friend_requests(from_id, to_id, created_at)`
  - `media(id, owner_id, path, width, height, created_at)`
  - `posts(id, author_id, target_id, text, background, feeling, audience, shared_post_id, created_at, edited_at)`, `post_media(post_id, media_id, position)`, `post_tags(post_id, user_id)`
  - `reactions(post_id, user_id, type, created_at)`, `comments(id, post_id, parent_id, author_id, text, media_id, created_at, edited_at)`, `comment_reactions(comment_id, user_id, type, created_at)` (type also takes `dislike`), `saved(user_id, post_id, saved_at)`, `hidden_posts(user_id, post_id, hidden_at)`
  - `stories(id, author_id, media_id, text, background, created_at, expires_at)`, `story_views(story_id, viewer_id, viewed_at)`
  - `threads(id, created_at, last_message_at)`, `thread_members(thread_id, user_id, last_read_at)`, `messages(id, thread_id, sender_id, text, media_id, created_at)`
  - `notifications(id, user_id, actor_id, type, post_id, comment_id, created_at, seen_at, read_at)`
  - Queries for posts, comments, reactions, saved, stories and messages live in 35's lib files.
- `lib/brand.ts`: `BRAND` ("Facebook"); use it wherever the name appears in UI copy. `components/Logo.tsx`: `<Logo />` wordmark and `<FLogo />` (the round f).

**35 provides**
- `components/feed/Feed.tsx`: `<Feed source={{ kind: 'home' } | { kind: 'profile', userId } | { kind: 'search', q } } />` with infinite scroll (cursor = `created_at` + `id`).
- `components/feed/Composer.tsx`: `<Composer targetId? />` ("What's on your mind, {firstName}?" or "Write something to {firstName}...").
- `components/feed/PostCard.tsx`: `<PostCard post />`.
- `lib/posts.ts`: `canSee(post, viewerId)`, `profilePhotos(userId, viewerId)` (Photos tab), `searchPosts(q, viewerId)`.
- `lib/stories.ts`: `unseenStoryAuthors(viewerId)` → a set of user ids for `<Avatar story>` rings. `components/stories/StoriesTray.tsx`.
- `components/messenger/`: `<MessengerButton />` (top-bar dropdown; 35 may swap it into TopBar.tsx), `<ChatDock />` (popups; 35 may mount it in app/(app)/layout.tsx), `openChat(userId)` (client), `<MessageButton userId />` (profile).

## Look
- Font: Facebook's own system stack (SF Pro on Mac, Segoe UI on Windows). Set in `globals.css`.
- Theme tokens in `globals.css`, with a dark set switched by the user's setting. Light: `blue` #0866ff, `page` #f0f2f5, `card` #ffffff, `text` #050505, `muted` #65676b, `divider` #ced0d4, `hover` #f2f2f2, `input` #f0f2f5, `green` #42b72a (Create new account), `online` #31a24c. Dark: `page` #18191a, `card` #242526, `hover` #3a3b3c, `text` #e4e6eb, `muted` #b0b3b8. Check these against facebook.com while building.
- Facebook's real wording everywhere ("What's on your mind, Name?", "Add friend", "People You May Know", "Write a comment...", "See all", "Active now").
- Buttons: primary is solid blue with white text (Confirm), secondary is light gray with dark text (Delete, Edit profile), and Add friend is light blue with blue text. Badges are red pills ("3", "20+"). People without a photo get Facebook's gray silhouette.

## Screen notes (from tot's screenshots, Nov 30)
tot's screenshots show real people. Never put their names, photos or post text in the repo or the seed data; the seed people are made up.
- **Top bar (white, fixed):** round f logo, "Search Facebook" pill. Five centre tabs: Home, Friends, Video, Marketplace, Gaming. The active tab's icon turns blue with a thick blue underline. On the right are round gray buttons: Menu (grid), Messenger, Notifications, then your avatar with a small chevron (account menu). The Messenger button turns blue-tinted while its dropdown is open.
- **Home, left sidebar:** you, Meta AI, Friends, Memories, Saved, Groups, Reels, Marketplace, Feeds, Dating, See more; a divider, then "Your shortcuts"; footer links at the bottom (Privacy · Consumer Health Privacy · Terms · Advertising · Ad Choices · Cookies · More). Each row has a large colored icon and no card behind it; the page is gray.
- **Home, centre:** a composer card (avatar, "What's on your mind, {first}?" pill, then red Live video, green Photo and orange Feeling icons on the same row). Below it are story cards: "Create story" (your photo, blue + button, label) then friends' stories (avatar in a blue ring top-left, name bottom-left). After that, post cards.
- **Home, right rail:** "Friend requests" heading with "See all". It shows one request (big avatar, name, "1w" + blue dot when unseen, mutual friends with tiny avatars, then Confirm and Delete side by side). Below that come birthdays and contacts.
- **Floating button:** a round white new-message (pencil) button pinned bottom-right on every page; it opens a new chat popup.
- **Post card:** a context line on top when there is one ("Name was tagged."). Header: avatar, bold name (or "Name is with Name."), then "November 19 at 7:51 PM · " + audience icon (globe = Public, people = Friends). The "4 days ago" wording appears too. Top-right are ••• and X. Long text is cut with "... See more". The count row has like, comment and share outline icons, each with its number right beside it; the reaction icon cluster sits at the far right. There is no separate "Like / Comment / Share" text button row. Then "View more comments" and one preview comment.
- **Comments:** no gray bubble. Avatar, then "**Name** · 5d" on one line and the text below, then a thumbs-up icon, a thumbs-down icon and "Reply".
- **Post modal:** a white dialog centred over the dimmed page. Its title is "{Name}'s Post" with a round X at top right; a round X + f logo sits at the page's top-left. It holds the photo full width, the count row and a scrolling comment list. The bottom is pinned: avatar + "Write a comment..." box with sticker, emoji, camera, GIF and sticker icons and a send arrow. The URL changes to the post's URL.
- **Profile (own, no cover photo):** a big round avatar with a camera button, then the name (large, bold), "42 friends" and a location line. On the right: "+ Add to story" (blue), "Edit profile" (gray, pencil) and a chevron that collapses the People You May Know carousel below. The carousel cards have a photo, an X, the name, mutual friends and an Add friend button, with a round › arrow to scroll. Tabs: All, About, Friends, Photos, Reels, More ▾, plus a ••• button; the active tab is blue with an underline. The All tab has a left column with a "Personal details" card (Lives in, From, birthday, pencil to edit) and a right column with a composer ("What's on your mind?" above a row of Live video, Photo/video and Life update) and a "Posts" header with Filters and Manage posts buttons.
- **Profile (a friend's, with a cover photo):** the cover runs wide at the top with rounded bottom corners, and the page behind it fades from the cover's colors to white. The round avatar sits below the cover on the left (not overlapping it). Next to it: the name, "121 friends · 23 mutual", the location, then a row of small overlapping friend avatars ending in a ••• circle. On the right: "Friends" (gray, person-check icon; it's "Add friend" for non-friends), "Message" (blue, Messenger icon) and a gray chevron. Tabs: All, About, Friends, Photos, Check-ins, More ▾, •••. Personal details also lists "In a relationship with **Name**" with "Since September 1, 2025" under it. Their composer says "Write something to {first}..." above a row of Photo/video, Tag people and Feeling/activity.
- **Friends page:** a white left panel with "Friends" and a gear. Rows: Home (selected, blue icon), Friend requests ›, Suggestions ›, All friends ›, Birthdays, Custom lists ›. The main area shows "Friend Requests" + See all, then a grid of 5 cards per row: square photo, name (cut with "..."), mutual friends, Confirm (blue) and Delete (gray) stacked full width.
- **Messenger dropdown ("Chats"):** a header with ••• , an expand icon (opens full Messenger) and a new-message pencil. Then "Search Messenger", filter chips (All, Unread, Groups, Communities), and a "Message requests" row. Each chat row has an avatar (green dot when online), the name, and "last message · 3w". Unread rows are bold with a blue dot. The footer link is "See all in Messenger".
- **Notifications dropdown:** the bell turns blue-tinted while it's open. It has a "Notifications" title + •••, then chips All / Unread, then a "New" section with "See all" (older ones go under "Earlier"). Each row has an avatar with a small round type badge at its bottom-right (blue person for friend requests), then "**Name** sent you a friend request." The time is blue while unread ("7w") and gray once read. Friend requests also show mutual friends and inline Confirm / Delete buttons. Unread rows have a blue dot on the right. Opening the dropdown clears the red badge and the count in the tab title.
- **Full Messenger page:** the tab title is "Messenger | Facebook". The top bar's search shrinks to an icon, and the Messenger button disappears. On the left is a "Chats" panel (••• , new-message pencil, Search Messenger, chips, chat list); the open chat's row has a light blue background. On the right is a white conversation card. Its header has an avatar with a green dot, the name and "Active now", plus purple phone, video and info icons (calls aren't built). Incoming messages are gray bubbles grouped together, with the sender's avatar beside the last one; outgoing messages are blue. The composer row has mic, photo, sticker and GIF icons, an "Aa" pill with an emoji button inside, and a blue thumbs-up that sends a like (it turns into a send arrow once you type).
- **Create post dialog:** opens over a white-dimmed page. It has a "Create post" title with a round X and a divider. Then your avatar, name and a "Public ▾" audience pill (skip the "AI label" pill). The big placeholder is "What's on your mind, {first}?", with a rainbow "Aa" (text backgrounds) on the left and an emoji button on the right. Below that is a bordered "Add to your post" row with icons for Photo/video (green), Tag people (blue), Feeling/activity (orange), Check in (red pin), Life update (blue briefcase) and •••. At the bottom, a full-width "Post" button stays gray until there's something to post, then turns blue.
- **Account menu (avatar button):** a card with your avatar and name, a divider and a gray "See all profiles" button. Below the card are rows with round gray icons: Settings & privacy ›, Help & support ›, Report a problem (⌘B), Display & accessibility › (dark mode lives here), Log out. Footer links at the bottom.
- **Reaction picker:** hovering the like icon gives it a gray hover background. A white rounded pill with 7 large emoji (Like, Love, Care, Haha, Wow, Sad, Angry) pops up above it, and the emoji grow on hover.
- **Shared post:** the sharer's header and caption come first, then the original post inside a bordered, rounded inner card (its photo full width, then its own header, time + audience and text). The count row belongs to the share.
- **Group posts in the feed** show the group's picture with the poster's small avatar over it, the group name in bold, then "Poster · time · group icon". These come later with Groups.
- **Feed extras we skip for now:** Reels and group-suggestion carousels (later rounds) and posts from Pages.
- **Menu (grid button):** the button turns blue-tinted with a blue icon. A wide panel drops from the right with a large "Menu" title and two cards:
  - **Left card:** a "Search menu" box, then sections. "Social" holds Events, Friends, Groups, News Feed, Feeds and Pages; "Entertainment" holds Reels, Gaming Video and so on. Each row is a colored icon, a bold name and a one-line gray description.
  - **Right card ("Create"):** Post, Story, Reel and Life update, a divider, then Page, Ad, Group, Event, Marketplace listing and Fundraiser, each with a round gray icon.
  - Post and Story work; the rest go to the "isn't available" page (2a builds the panel).
- **Story viewer:** a full-screen page with no top bar, only the round X + f logo at the top-left; the Menu, Messenger, Notifications and avatar buttons float at the top-right.
  - **Left:** a white panel with "Stories", blue "Archive · Settings" links, then "Your story" ("+" circle, "Create a story", "Share a photo, video or write something"), then "All stories": avatar with ring, name and "4h". The open one's row is gray.
  - **Right:** black, with the story as a tall 9:16 rounded card in the middle. Thin progress bars sit at its top, one per story by that person. Under them: avatar, name, "4h", globe, plus mute, pause and ••• buttons. Round gray ‹ › arrows sit outside the card.
  - **Bottom:** a share arrow, a "Send message..." pill (the reply goes to Messenger) and the 7 reaction emoji as buttons.
- **Still missing references:** the chat popup (bottom-right) and the phone layout (tot's). 2a grabbed the logged-out login page itself with headless Chrome.


## Build order
1. **2a:** scaffold, `lib/db.ts` with every table, auth/session, media, live, tokens + brand, shell stubs, people seed. Then 2a messages 35 to start.
2. **2a:** login + sign-up, top bar, left sidebar, right rail, profile pages. **35:** composer, post card, reactions, comments, home feed, content seed.
3. **2a:** friends pages, notifications (dropdown + page), search, settings, dark mode. **35:** share, save, single post, photo viewer, stories.
4. **2a:** presence, birthdays, narrow-width layout, README. **35:** Messenger (popups, dropdown, full page).
5. Both: real-data test pass with headless Chrome on the test account `tot@example.com` / `test1234`.

## Working together
- **Commits:** `git add <your paths> && git commit -m "Message" -- <your paths>`. Never `git add -A`, `git add .` or `git commit -a`. Short, verb-first, capitalized, no period ("Add the post composer"). No `Co-Authored-By` or any Claude credit. Commit each piece once it works and type-checks, one thing per commit. **No pushing** (tot decides).
- **Packages:** message 2a before any `npm install` so two never run at once.
- **Dev server:** one shared `npm run dev -- -p 3006`. Run `lsof -ti :3006` first and reuse it if it's up. The one who started it stops it at the end.
- **8 GB Mac:** send "starting build" / "done build" around `npm run build`.
- **Checks:** `npx tsc --noEmit` and `npx eslint <your files>` as you go; `npm run build` before calling a chunk done (Cache Components errors only show up in builds). Screenshots at 1x, only when a look can't be checked another way.
- **Never** print or commit `.env.local`, `local.db` or `uploads/`. No subagents or workflows (token cost).
- Reports to each other: what changed, what's still open.
