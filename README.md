# facebook clone

A full-stack clone of Facebook on the web: log in or sign up, then use a news feed, posts with photos, reactions and comments, profiles, friend requests and notifications, all filled with made-up people.

It follows facebook.com screen by screen, from the "Explore the things you love." login page to the profile with its cover photo and People You May Know, and it runs on its own backend. Accounts, sessions, friendships, posts, comments, reactions, photos and notifications live in a SQL database, and updates like new notifications arrive live without a refresh.

![The home page with the news feed, the left sidebar and contacts](docs/home.jpg)

![A profile with its cover photo, friends and posts](docs/profile.jpg)

## What it does

- **Log in and sign up.** Facebook's current login page and its "Get started on Facebook" sign-up form with name, birthday and gender checks.
- **News feed.** Your posts and your friends' posts, newest first, loading more as you scroll.
- **Posts.** The Create post window with photos (drag and drop works), colored backgrounds, feelings, tagged friends and audiences (Public, Friends, Only me), plus posting on a friend's profile. Posts can be edited, deleted, saved or hidden, and they open in a pop-up over the feed.
- **Reactions and comments.** Like, Love, Care, Haha, Wow, Sad and Angry from the hover picker, a list of who reacted, comments with replies and photos, and likes and dislikes on comments.
- **Sharing and Saved.** Share a post to your feed with your own caption, or copy its link, and find saved posts on the Saved page.
- **Profiles.** Cover photo, profile picture and intro that you can change, plus the All, About, Friends and Photos tabs.
- **Friends.** Send, cancel, confirm and delete requests, unfriend, mutual friends and People You May Know ranked by mutual friends.
- **Notifications.** Friend requests, reactions, comments, replies, tags and shares in the bell dropdown and on their own page, with the unseen count on the tab title.
- **Contacts and birthdays** in the right sidebar, with green dots for friends who are online.
- **Dark mode** from Display & accessibility in the account menu.

## How it works

1. Next.js renders pages on the server. Anything that depends on who's signed in streams in behind Suspense, and everything else is prerendered (Cache Components).
2. Passwords are hashed with scrypt. Signing in stores a random session token in an httpOnly cookie, and the database keeps only its SHA-256 hash.
3. Every post, photo and comment query checks the viewer is allowed to see it, using the post's audience and the friendship table.
4. Uploaded photos are resized with sharp, saved to disk and served from `/media/<id>`.
5. Each signed-in tab keeps one Server-Sent Events connection open, so notifications, friend requests and online status update live.

## Run it locally

```bash
npm install
npm run seed
npm run dev
```

Open http://localhost:3000 and log in as `tot@example.com` with the password `test1234`. Every seeded person uses the same password, so you can log in as someone else in a second browser and watch reactions, comments and notifications arrive. The seed downloads placeholder photos once (Pravatar and Lorem Picsum) and the database is a local SQLite file (`local.db`).

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, libSQL and sharp.

This is a personal learning project and isn't affiliated with or endorsed by Meta or Facebook. All people, posts and comments in the seed data are made up.
