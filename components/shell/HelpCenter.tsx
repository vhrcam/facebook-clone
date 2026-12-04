"use client";

import { useState } from "react";
import { SearchIcon } from "@/components/icons";

const TOPICS: { title: string; items: [question: string, answer: string][] }[] = [
  {
    title: "Using Facebook",
    items: [
      ["How do I add a friend?", "Go to their profile and click Add friend, or use People You May Know on your profile or the Friends page. They'll get a request to confirm."],
      ["How do I create a post?", "Click What's on your mind? at the top of your feed. Add text, photos or a video, pick who can see it, then click Post."],
      ["How do I share a story?", "Click Create story at the start of the stories row. Stories disappear after 24 hours."],
    ],
  },
  {
    title: "Managing your account",
    items: [
      ["How do I change my password?", "Open the menu under your profile picture, then Settings & privacy, then Password and security."],
      ["How do I log out of other sessions?", "In Settings, the Where you're logged in section lists every session. You can end any of them."],
      ["How do I turn on dark mode?", "Open the menu under your profile picture, then Display & accessibility, and choose On or Automatic."],
    ],
  },
  {
    title: "Privacy and safety",
    items: [
      ["Who can see my posts?", "Each post has its own audience: Public, Friends or Only me. You can set a default audience in Settings."],
      ["What does Restricted do?", "People on your Restricted list only see your public posts and posts you tag them in. Manage it from Friends, then Custom lists."],
      ["How do I report a problem?", "Open the menu under your profile picture and choose Report a problem, or press ⌘ B. Reports show up in your Support Inbox."],
    ],
  },
  {
    title: "Groups",
    items: [
      ["How do I join a group?", "Find one in Groups, then Discover and click Join group. Private groups send a request that an admin approves."],
      ["How do I invite friends to a group?", "Open the group and click Invite. Friends get a notification and can join right from it."],
      ["How do I create a group?", "Go to Groups and click Create new group. Choose a name and whether it's public or private."],
    ],
  },
  {
    title: "Marketplace",
    items: [
      ["How do I sell something?", "Go to Marketplace and click Create new listing. Add photos, a title, price, category and condition, then Publish."],
      ["How do I contact a seller?", "Open the listing and send a message from Send seller a message. It opens a chat with the listing attached."],
      ["How do I mark an item as sold?", "Open the listing or go to Selling and click Mark as sold."],
    ],
  },
  {
    title: "Events",
    items: [
      ["How do I create an event?", "Go to Events and click Create new event. Add a name, date and time, location and who can see it."],
      ["How do I RSVP?", "On the event page, click Going or Interested. The host gets a notification when you're going."],
      ["Where are events I'm invited to?", "Under Events, then Your events. Invitations are also in your notifications."],
    ],
  },
];

export function HelpCenter() {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const topics = TOPICS.map((t) => ({ ...t, items: t.items.filter(([question, answer]) => !term || `${question} ${answer}`.toLowerCase().includes(term)) })).filter(
    (t) => t.items.length,
  );
  return (
    <>
      <div className="bg-blue px-4 pb-10 pt-8 text-center text-white">
        <h1 className="text-[28px] font-bold">How can we help you?</h1>
        <label className="mx-auto mt-4 flex h-12 max-w-[600px] items-center gap-2 rounded-full bg-card px-4 text-text">
          <SearchIcon width={18} height={18} className="text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search help articles..." aria-label="Search help articles" className="w-full bg-transparent text-[17px] outline-none placeholder:text-muted" />
        </label>
      </div>
      <div className="mx-auto grid max-w-[1000px] gap-4 px-4 py-6 md:grid-cols-2">
        {topics.map((t) => (
          <section key={t.title} className="rounded-lg bg-card p-4 shadow-card">
            <h2 className="text-[20px] font-bold">{t.title}</h2>
            {t.items.map(([question, answer]) => (
              <details key={question} className="group border-t border-divider py-2 first-of-type:border-t-0">
                <summary className="cursor-pointer list-none py-1 text-[15px] font-semibold text-link hover:underline">{question}</summary>
                <p className="pb-1 text-[15px] text-muted">{answer}</p>
              </details>
            ))}
          </section>
        ))}
        {!topics.length && <p className="py-10 text-center text-[17px] font-semibold text-muted md:col-span-2">No articles match &ldquo;{q.trim()}&rdquo;</p>}
      </div>
    </>
  );
}
