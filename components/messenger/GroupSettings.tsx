"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { Confirm, Dialog } from "@/components/feed/Dialog";
import { useMe } from "@/components/feed/me";
import { LogoutIcon, PencilIcon, PlusIcon } from "@/components/icons";
import type { Conversation, Person } from "@/lib/messages";
import { addPeople, leaveChat, renameChat } from "./actions";
import { PeopleResults, ToField, usePeople } from "./PickPeople";

export type GroupDialog = "rename" | "add" | "leave" | null;

const cancel = "h-9 rounded-md px-3 text-[15px] font-semibold text-link hover:bg-hover";
const primary = "h-9 min-w-[100px] rounded-md bg-blue px-4 text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-50";

function Rename({ threadId, name, onClose }: { threadId: string; name: string | null; onClose: () => void }) {
  const [value, setValue] = useState(name ?? "");
  const [busy, setBusy] = useState(false);
  const changed = value.trim() !== (name ?? "");
  const save = async () => {
    if (!changed || busy) return;
    setBusy(true);
    await renameChat(threadId, value).catch(() => false);
    onClose();
  };
  return (
    <Dialog title="Change chat name" onClose={onClose} width={548}>
      <p className="px-4 pt-4 text-[15px] text-muted">Changing the name of a group chat changes it for everyone.</p>
      <div className="px-4 pt-3">
        <input
          autoFocus
          value={value}
          maxLength={100}
          aria-label="Chat name"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && save()}
          className="h-12 w-full rounded-md border border-line bg-card px-3 text-[15px] outline-none focus:border-blue"
        />
      </div>
      <div className="flex justify-end gap-2 p-4">
        <button type="button" onClick={onClose} className={cancel}>
          Cancel
        </button>
        <button type="button" disabled={!changed || busy} onClick={save} className={primary}>
          Save
        </button>
      </div>
    </Dialog>
  );
}

function AddPeople({ threadId, members, onClose }: { threadId: string; members: string[]; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<Person[]>([]);
  const [busy, setBusy] = useState(false);
  const people = usePeople(q).filter((p) => !members.includes(p.id));
  const add = async () => {
    if (!picked.length || busy) return;
    setBusy(true);
    await addPeople(
      threadId,
      picked.map((p) => p.id),
    ).catch(() => 0);
    onClose();
  };
  return (
    <Dialog title="Add people" onClose={onClose} width={548}>
      <ToField picked={picked} q={q} onQ={setQ} onRemove={(id) => setPicked((list) => list.filter((p) => p.id !== id))} />
      <div className="thin-scrollbar max-h-[320px] min-h-[120px] overflow-y-auto p-2">
        <PeopleResults
          people={people}
          picked={picked}
          onPick={(p) => {
            setPicked((list) => [...list, p]);
            setQ("");
          }}
        />
      </div>
      <div className="flex justify-end gap-2 border-t border-line p-4">
        <button type="button" onClick={onClose} className={cancel}>
          Cancel
        </button>
        <button type="button" disabled={!picked.length || busy} onClick={add} className={primary}>
          Add people
        </button>
      </div>
    </Dialog>
  );
}

export function GroupDialogs({ convo, open, onClose, onLeft }: { convo: Conversation; open: GroupDialog; onClose: () => void; onLeft: () => void }) {
  const me = useMe();
  const threadId = convo.threadId;
  if (!threadId || !open) return null;
  if (open === "rename") return <Rename threadId={threadId} name={convo.name} onClose={onClose} />;
  if (open === "add") return <AddPeople threadId={threadId} members={[me.id, ...convo.people.map((p) => p.id)]} onClose={onClose} />;
  return (
    <Confirm
      title="Leave group?"
      body="You will stop receiving messages from this conversation and people will see that you left."
      action="Leave group"
      onConfirm={() => leaveChat(threadId).then((ok) => ok && onLeft(), () => {})}
      onClose={onClose}
    />
  );
}

export function GroupInfo({ convo, onOpen }: { convo: Conversation; onOpen: (d: GroupDialog) => void }) {
  const me = useMe();
  const row = "flex w-full items-center gap-3 rounded-md p-2 text-left text-[15px] font-medium hover:bg-hover";
  const icon = "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-btn text-text";
  return (
    <div className="mt-4 text-left">
      <div className="px-2 pb-1 text-[17px] font-semibold">Chat members</div>
      {[{ ...me, online: false }, ...convo.people].map((p) => (
        <Link key={p.id} href={`/${p.username}`} className={row}>
          <Avatar user={p} size={36} online={p.online} />
          <span className="truncate">{p.name}</span>
        </Link>
      ))}
      <button type="button" onClick={() => onOpen("add")} className={row}>
        <span className={icon}>
          <PlusIcon width={18} height={18} />
        </span>
        Add people
      </button>
      <div className="mt-3 border-t border-line pt-3">
        <button type="button" onClick={() => onOpen("rename")} className={row}>
          <span className={icon}>
            <PencilIcon width={18} height={18} />
          </span>
          Change chat name
        </button>
        <button type="button" onClick={() => onOpen("leave")} className={row}>
          <span className={icon}>
            <LogoutIcon width={18} height={18} />
          </span>
          Leave group
        </button>
      </div>
    </div>
  );
}
