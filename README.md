# facebook clone

A full-stack clone of Facebook on the web: log in or sign up, then use a news feed, posts with photos and videos, reactions and comments, Stories, Messenger, Groups, Marketplace, Events, Video, Reels, live video, Pages, search, profiles, friend requests and notifications, all filled with made-up people.

It follows facebook.com screen by screen, from the "Explore the things you love." login page to the profile with its cover photo and People You May Know, and it runs on its own backend. Accounts, sessions, friendships, posts, comments, reactions, stories, messages, groups, Marketplace listings, events, Pages, photos, videos and notifications live in a SQL database, and updates like new messages, comments and notifications arrive live without a refresh.

## What it does

- **Log in and sign up.** Facebook's current login page and its "Get started on Facebook" sign-up form with name, birthday and gender checks. New accounts get a welcome card with first steps.
- **News feed.** Your posts and your friends' posts plus posts from your groups and the Pages you follow, ranked and loading more as you scroll, with People You May Know and Sponsored posts along the way, whose buttons open a short form or a demo shop with a cart. The Feeds page shows the newest posts from All, Favorites, Friends, Groups or Pages. Photo and text stories sit on top for 24 hours and open in a full-screen viewer where you can reply or react. Search in the top bar suggests people, Pages and groups as you type and finds posts, its filters cover photos, videos, groups, Pages, events and Marketplace listings, and recent searches can be cleared from your search history.
- **Posts.** The Create post window with photos (drag and drop works), colored backgrounds, feelings, check-ins at local Pages, life updates, tagged friends and audiences (Public, Friends, Only me), plus posting on a friend's profile. Posts can be edited, deleted, saved or hidden, and they open in a pop-up over the feed. Photos open in a full-screen viewer with the comments beside them, and videos up to 110 MB play right in the feed.
- **Reactions and comments.** Like, Love, Care, Haha, Wow, Sad and Angry from the hover picker, a list of who reacted, comments with replies, photos, stickers and GIFs, and likes and dislikes on comments.
- **Sharing and Saved.** Share a post to your feed with your own caption, or copy its link, find saved posts on the Saved page and sort them into collections, and look back at past posts in Memories.
- **Profiles.** Cover photo, profile picture and intro that you can change, plus the All, About, Friends and Photos tabs. Pictures get a blue ring when there's a new story, and hovering over a name shows a preview card. Your posts can be filtered by year or author and managed in bulk.
- **Friends.** Send, cancel, confirm and delete requests, unfriend, mutual friends and People You May Know ranked by mutual friends, plus a Birthdays page where you can write on a friend's profile and custom friend lists like Close Friends.
- **Groups.** Public and private groups with a feed of posts from all your groups, Discover, invites and join requests, plus each group's About, Discussion, People and Media tabs. Admins can edit the group and approve new members.
- **Pages.** Follow businesses and creators, create your own Page with a category, contact info and hours, invite friends to follow it, and post as your Page. Page posts show up in the feeds of everyone who follows the Page.
- **Events.** Create events, invite friends, answer Going or Interested, and browse your upcoming events and friends' birthdays.
- **Marketplace.** Browse listings by category or search, save the ones you like, list your own items with photos, mark them sold, and message a seller with the listing attached.
- **Video and Reels.** A Video page of video posts, a full-screen Reels player you can scroll through, and live video: go live from your webcam, friends watch and comment as it happens from the feed or the Live tab, and the video stays on your post after you end it.
- **Notifications.** Friend requests, reactions, comments, replies, tags, shares, birthdays, memories to look back on, group and event invites, Page follows and friends going live in the bell dropdown and on their own page, with the unseen count on the tab title. Each one can be marked read or unread, or removed, and memory notifications can be turned off in Memories.
- **Contacts and birthdays** in the right sidebar, with green dots for friends who are online. Clicking a contact opens a Messenger chat with photos, stickers, GIFs, voice clips, typing and seen, plus voice and video calls, and there's a full Messenger page too, with group chats, message requests, search inside a chat, and chats you can mute, archive, delete or report.
- **Dark mode** from Display & accessibility in the account menu, next to settings for your name, username, email, password, logged-in devices and default post audience, plus the Help Center, Support Inbox and Report a problem.

## How it works

1. Next.js renders pages on the server. Anything that depends on who's signed in streams in behind Suspense, and everything else is prerendered (Cache Components).
2. Passwords are hashed with scrypt. Signing in stores a random session token in an httpOnly cookie, and the database keeps only its SHA-256 hash. Logging out or changing your password also closes the live connections of the sessions it ends.
3. Every post, photo and comment query checks the viewer is allowed to see it, using the post's audience and the friendship table.
4. Uploaded photos are resized with sharp, and videos are converted to MP4 with a poster frame by ffmpeg. Both are saved to disk and served from `/media/<id>`, with video seeking through range requests.
5. Each signed-in tab keeps one Server-Sent Events connection open, so messages, comments, reactions, notifications, friend requests and online status update live. Calls and live videos use the same connection to set up, then the browsers talk directly over WebRTC. The broadcaster's browser also records the live video, and ffmpeg converts it when it ends so it stays on the post.

## Run it locally

```bash
npm install
npm run seed
npm run dev
```

Open http://localhost:3000 and log in as `tot@example.com` with the password `test1234`. Every seeded person uses the same password, so you can log in as someone else in a second browser and watch reactions, comments and notifications arrive. The seed downloads placeholder photos once (Pravatar and Lorem Picsum) and the database is a local SQLite file (`local.db`). Stories expire after 24 hours, and `npm run seed:stories` makes new ones. Seeded videos are made with ffmpeg, so install it first. GIFs come from GIPHY, so copy `.env.example` to `.env.local` and add a free GIPHY API key.

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, libSQL, sharp, ffmpeg and the GIPHY API.

This is a personal learning project and isn't affiliated with or endorsed by Meta or Facebook. All people, posts, comments, groups, businesses and Pages in the seed data are made up.
