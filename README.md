# facebook clone

A full-stack clone of Facebook on the web: log in or sign up, then use a news feed, posts with photos, reactions and comments, Stories, Messenger, search, profiles, friend requests and notifications, all filled with made-up people.

It follows facebook.com screen by screen, from the "Explore the things you love." login page to the profile with its cover photo and People You May Know, and it runs on its own backend. Accounts, sessions, friendships, posts, comments, reactions, stories, messages, photos and notifications live in a SQL database, and updates like new messages, comments and notifications arrive live without a refresh.

## What it does

- **Log in and sign up.** Facebook's current login page and its "Get started on Facebook" sign-up form with name, birthday and gender checks. New accounts get a welcome card with first steps.
- **News feed.** Your posts and your friends' posts, newest first, loading more as you scroll, with People You May Know along the way. Photo and text stories sit on top for 24 hours and open in a full-screen viewer where you can reply or react. Search in the top bar finds people and posts.
- **Posts.** The Create post window with photos (drag and drop works), colored backgrounds, feelings, tagged friends and audiences (Public, Friends, Only me), plus posting on a friend's profile. Posts can be edited, deleted, saved or hidden, and they open in a pop-up over the feed. Photos open in a full-screen viewer with the comments beside them.
- **Reactions and comments.** Like, Love, Care, Haha, Wow, Sad and Angry from the hover picker, a list of who reacted, comments with replies and photos, and likes and dislikes on comments.
- **Sharing and Saved.** Share a post to your feed with your own caption, or copy its link, and find saved posts on the Saved page.
- **Profiles.** Cover photo, profile picture and intro that you can change, plus the All, About, Friends and Photos tabs. Pictures get a blue ring when there's a new story, and hovering over a name shows a preview card.
- **Friends.** Send, cancel, confirm and delete requests, unfriend, mutual friends and People You May Know ranked by mutual friends, plus a Birthdays page where you can write on a friend's profile.
- **Notifications.** Friend requests, reactions, comments, replies, tags, shares and birthdays in the bell dropdown and on their own page, with the unseen count on the tab title.
- **Contacts and birthdays** in the right sidebar, with green dots for friends who are online. Clicking a contact opens a Messenger chat with photos, typing and seen, and there's a full Messenger page too.
- **Dark mode** from Display & accessibility in the account menu, next to settings for your name, username, email, password, logged-in devices and default post audience.

## How it works

1. Next.js renders pages on the server. Anything that depends on who's signed in streams in behind Suspense, and everything else is prerendered (Cache Components).
2. Passwords are hashed with scrypt. Signing in stores a random session token in an httpOnly cookie, and the database keeps only its SHA-256 hash. Logging out or changing your password also closes the live connections of the sessions it ends.
3. Every post, photo and comment query checks the viewer is allowed to see it, using the post's audience and the friendship table.
4. Uploaded photos are resized with sharp, saved to disk and served from `/media/<id>`.
5. Each signed-in tab keeps one Server-Sent Events connection open, so messages, comments, reactions, notifications, friend requests and online status update live.

## Run it locally

```bash
npm install
npm run seed
npm run dev
```

Open http://localhost:3000 and log in as `tot@example.com` with the password `test1234`. Every seeded person uses the same password, so you can log in as someone else in a second browser and watch reactions, comments and notifications arrive. The seed downloads placeholder photos once (Pravatar and Lorem Picsum) and the database is a local SQLite file (`local.db`). Stories expire after 24 hours, and `npm run seed:stories` makes new ones.

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, libSQL and sharp.

This is a personal learning project and isn't affiliated with or endorsed by Meta or Facebook. All people, posts and comments in the seed data are made up.
