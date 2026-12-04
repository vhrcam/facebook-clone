"use client";

import { useState, useTransition } from "react";
import { postBirthdayWish } from "@/app/(app)/events/(nav)/birthdays/actions";

export function BirthdayWish({ friendId, firstName }: { friendId: string; firstName: string }) {
  const [text, setText] = useState("");
  const [posted, setPosted] = useState(false);
  const [pending, start] = useTransition();
  if (posted) return <p className="mt-2 text-[13px] text-muted">Your post was shared on {firstName}&apos;s profile.</p>;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => setPosted(await postBirthdayWish(friendId, text)));
      }}
      className="mt-2"
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={pending}
        placeholder={`Write on ${firstName}'s profile...`}
        className="h-9 w-full rounded-full bg-input px-3 text-[15px] outline-none placeholder:text-muted"
      />
    </form>
  );
}
