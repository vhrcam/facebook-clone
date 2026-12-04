"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { friendsToInvite, inviteFriends } from "@/app/(app)/groups/actions";
import { Avatar } from "@/components/Avatar";
import { CheckIcon, CloseIcon, SearchIcon } from "@/components/icons";

type Friend = { id: string; name: string; username: string; avatar: string | null; invited: boolean };

export function InviteDialog({ groupId, groupName, onClose }: { groupId: string; groupName: string; onClose: () => void }) {
  const [friends, setFriends] = useState<Friend[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [q, setQ] = useState("");
  const [sent, setSent] = useState<number | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    friendsToInvite(groupId).then(setFriends);
  }, [groupId]);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (friends ?? []).filter((f) => !term || f.name.toLowerCase().includes(term));
  }, [friends, q]);

  const toggle = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-overlay p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Invite friends to this group"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop flex max-h-[min(720px,100%)] w-full max-w-[700px] flex-col rounded-lg bg-card shadow-menu"
      >
        <div className="relative border-b border-divider py-4 text-center">
          <h2 className="text-[20px] font-bold">Invite friends to this group</h2>
          <button onClick={onClose} aria-label="Close" className="absolute right-4 top-3 grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
            <CloseIcon width={18} height={18} />
          </button>
        </div>
        {sent !== null ? (
          <div className="p-8 text-center">
            <p className="text-[17px] font-semibold">{sent ? `Invites sent to ${sent} friend${sent === 1 ? "" : "s"}` : "No new invites were sent"}</p>
            <p className="mt-1 text-[15px] text-muted">They&apos;ll get a notification to join {groupName}.</p>
            <button onClick={onClose} className="mt-6 h-9 rounded-md bg-blue px-6 text-[15px] font-semibold text-white hover:bg-blue-hover">
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="p-4 pb-2">
              <label className="flex h-9 items-center gap-2 rounded-full bg-input px-3">
                <SearchIcon width={16} height={16} className="text-muted" />
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search for friends by name"
                  className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted"
                />
              </label>
              <p className="mt-3 text-[13px] font-semibold text-muted">{picked.size ? `${picked.size} FRIEND${picked.size === 1 ? "" : "S"} SELECTED` : "SUGGESTED"}</p>
            </div>
            <ul className="thin-scrollbar min-h-[200px] flex-1 overflow-y-auto px-2">
              {friends === null && <li className="p-4 text-center text-[15px] text-muted">Loading...</li>}
              {friends?.length === 0 && <li className="p-4 text-center text-[15px] text-muted">All your friends are already in this group.</li>}
              {shown.map((f) => {
                const on = picked.has(f.id);
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      disabled={f.invited}
                      onClick={() => toggle(f.id)}
                      className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-hover disabled:opacity-60"
                    >
                      <Avatar user={f} size={40} />
                      <span className="flex-1">
                        <span className="block text-[15px] font-semibold">{f.name}</span>
                        {f.invited && <span className="block text-[13px] text-muted">Invite sent</span>}
                      </span>
                      <span className={`grid h-5 w-5 place-items-center rounded border-2 ${on ? "border-blue bg-blue text-white" : "border-muted"}`}>
                        {on && <CheckIcon width={14} height={14} />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="flex justify-end gap-2 border-t border-divider p-4">
              <button onClick={onClose} className="h-9 rounded-md px-3 text-[15px] font-semibold text-link hover:bg-hover">
                Cancel
              </button>
              <button
                disabled={!picked.size || pending}
                onClick={() => start(async () => setSent(await inviteFriends(groupId, [...picked])))}
                className="h-9 rounded-md bg-blue px-6 text-[15px] font-semibold text-white hover:bg-blue-hover disabled:bg-disabled disabled:text-muted"
              >
                Send invites
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
