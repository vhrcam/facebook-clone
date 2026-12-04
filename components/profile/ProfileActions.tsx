"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { addFriend, cancelFriendRequest, confirmFriend, deleteFriendRequest, removeFriend } from "@/app/(app)/friends/actions";
import { ChevronDown, MessengerIcon, PersonAddIcon, PersonCheckIcon, PersonMinusIcon, PlusIcon } from "@/components/icons";
import { openChat } from "@/components/shell/ContactsList";
import { useDismiss } from "@/components/shell/useDismiss";

type Rel = "self" | "friends" | "sent" | "received" | "none";

const btn = "flex h-9 items-center gap-1.5 rounded-md px-3 text-[15px] font-semibold disabled:opacity-60";
const blue = `${btn} bg-blue text-white hover:bg-blue-hover`;
const gray = `${btn} bg-btn text-text hover:bg-press`;

export const togglePymk = () => window.dispatchEvent(new Event("toggle-pymk"));

function Menu({ label, icon, className, items }: { label: string; icon: React.ReactNode; className: string; items: [string, () => void][] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className={className}>
        {icon}
        {label}
      </button>
      {open && (
        <div className="animate-pop absolute right-0 top-11 z-20 w-56 rounded-lg bg-card p-2 shadow-menu">
          {items.map(([text, fn]) => (
            <button
              key={text}
              onClick={() => {
                setOpen(false);
                fn();
              }}
              className="flex w-full items-center rounded-md px-2 py-2 text-left text-[15px] font-medium hover:bg-hover"
            >
              {text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function OwnActions({ edit }: { edit: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="flex gap-2">
      <Link href="/stories/create" className={blue}>
        <PlusIcon width={16} height={16} />
        Add to story
      </Link>
      {edit}
      <button
        onClick={() => {
          setOpen(!open);
          togglePymk();
        }}
        aria-label={open ? "Hide people you may know" : "Show people you may know"}
        className={`${gray} px-3`}
      >
        <ChevronDown width={16} height={16} className={open ? "rotate-180" : ""} />
      </button>
    </div>
  );
}

export function ProfileActions({ userId, rel: initial, firstName }: { userId: string; rel: Rel; firstName: string }) {
  const [rel, setRel] = useState(initial);
  const [suggesting, setSuggesting] = useState(false);
  const [pending, start] = useTransition();
  const run = (fn: (id: string) => Promise<void>, next: Rel) =>
    start(async () => {
      await fn(userId);
      setRel(next);
    });

  const message = (
    <button onClick={() => openChat(userId)} className={rel === "friends" ? blue : gray}>
      <MessengerIcon width={16} height={16} />
      Message
    </button>
  );

  return (
    <div className="flex gap-2">
      {rel === "friends" && (
        <Menu
          label="Friends"
          icon={<PersonCheckIcon width={16} height={16} />}
          className={gray}
          items={[[`Unfriend ${firstName}`, () => run(removeFriend, "none")]]}
        />
      )}
      {rel === "none" && (
        <button disabled={pending} onClick={() => run(addFriend, "sent")} className={blue}>
          <PersonAddIcon width={16} height={16} />
          Add friend
        </button>
      )}
      {rel === "sent" && (
        <button disabled={pending} onClick={() => run(cancelFriendRequest, "none")} className={blue}>
          <PersonMinusIcon width={16} height={16} />
          Cancel request
        </button>
      )}
      {rel === "received" && (
        <Menu
          label="Respond"
          icon={<PersonCheckIcon width={16} height={16} />}
          className={blue}
          items={[
            ["Confirm", () => run(confirmFriend, "friends")],
            ["Delete request", () => run(deleteFriendRequest, "none")],
          ]}
        />
      )}
      {message}
      <button
        onClick={() => {
          setSuggesting(!suggesting);
          togglePymk();
        }}
        aria-label={suggesting ? "Hide people you may know" : "Show people you may know"}
        className={`${gray} px-3`}
      >
        <ChevronDown width={16} height={16} className={suggesting ? "rotate-180" : ""} />
      </button>
    </div>
  );
}
