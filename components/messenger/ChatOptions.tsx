"use client";

import { useRouter } from "next/navigation";
import { useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { Confirm, Dialog } from "@/components/feed/Dialog";
import { TrashIcon } from "@/components/feed/icons";
import { ReportDialog } from "@/components/feed/ReportDialog";
import { BellIcon, ReportIcon } from "@/components/icons";
import type { Person } from "@/lib/messages";
import { archiveChat, deleteChat, muteChat, reportChat } from "./actions";
import { ArchiveIcon, MutedIcon, ProfileIcon } from "./icons";

export type ChatTarget = { threadId: string; group: boolean; other: Person; archived: boolean; muted: boolean };
export type ChatItem = { key: "mute" | "profile" | "archive" | "delete" | "report"; label: string; icon: ReactNode; run: () => void };

const MUTE: [number, string][] = [
  [15, "For 15 minutes"],
  [60, "For 1 hour"],
  [480, "For 8 hours"],
  [1440, "For 24 hours"],
  [0, "Until I change it"],
];

function MuteDialog({ onMute, onClose }: { onMute: (minutes: number) => void; onClose: () => void }) {
  const [pick, setPick] = useState(15);
  return (
    <Dialog title="Mute conversation" onClose={onClose} width={548}>
      <div className="px-2 pt-2">
        {MUTE.map(([m, label]) => (
          <label key={m} className="flex cursor-pointer items-center justify-between rounded-md px-2 py-2.5 text-[15px] font-medium hover:bg-hover">
            {label}
            <input type="radio" name="mute" checked={pick === m} onChange={() => setPick(m)} className="h-5 w-5 accent-blue" />
          </label>
        ))}
        <p className="px-2 pt-2 text-[13px] text-muted">Chat windows will stay closed, and you won&apos;t get notified about new messages.</p>
      </div>
      <div className="flex justify-end gap-2 p-4">
        <button type="button" onClick={onClose} className="h-9 rounded-md px-3 text-[15px] font-semibold text-link hover:bg-hover">
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onMute(pick);
            onClose();
          }}
          className="h-9 min-w-[100px] rounded-md bg-blue px-4 text-[15px] font-semibold text-white hover:bg-blue-hover"
        >
          Mute
        </button>
      </div>
    </Dialog>
  );
}

export function useChatActions({ onNavigate, onDeleted }: { onNavigate?: () => void; onDeleted?: (c: ChatTarget) => void } = {}) {
  const router = useRouter();
  const [over, setOver] = useState<Record<string, Partial<ChatTarget>>>({});
  const [muting, setMuting] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<ChatTarget | null>(null);
  const [reporting, setReporting] = useState<ChatTarget | null>(null);
  const now = (c: ChatTarget) => ({ ...c, ...over[c.threadId] });
  const patch = (id: string, p: Partial<ChatTarget>) => setOver((o) => ({ ...o, [id]: { ...o[id], ...p } }));

  const setMuted = (id: string, minutes: number | null) => {
    patch(id, { muted: minutes !== null });
    muteChat(id, minutes).catch(() => patch(id, { muted: minutes === null }));
  };
  const mute = (target: ChatTarget) => {
    const c = now(target);
    if (c.muted) setMuted(c.threadId, null);
    else setMuting(c.threadId);
  };
  const archive = (target: ChatTarget) => {
    const c = now(target);
    patch(c.threadId, { archived: !c.archived });
    archiveChat(c.threadId, !c.archived).catch(() => patch(c.threadId, { archived: c.archived }));
  };

  const items = (target: ChatTarget): ChatItem[] => {
    const c = now(target);
    return [
      { key: "mute", label: c.muted ? "Unmute notifications" : "Mute notifications", icon: c.muted ? <BellIcon /> : <MutedIcon />, run: () => mute(c) },
      ...(c.group
        ? []
        : [
            {
              key: "profile" as const,
              label: "View profile",
              icon: <ProfileIcon />,
              run: () => {
                onNavigate?.();
                router.push(`/${c.other.username}`);
              },
            },
          ]),
      { key: "archive", label: c.archived ? "Unarchive chat" : "Archive chat", icon: <ArchiveIcon />, run: () => archive(c) },
      { key: "delete", label: "Delete chat", icon: <TrashIcon />, run: () => setDeleting(c) },
      ...(c.group ? [] : [{ key: "report" as const, label: "Report", icon: <ReportIcon />, run: () => setReporting(c) }]),
    ];
  };

  const dialogs = (
    <>
      {muting && <MuteDialog onMute={(m) => setMuted(muting, m)} onClose={() => setMuting(null)} />}
      {deleting && (
        <Confirm
          title="Delete chat?"
          body="You can't undo this after deleting your copy of the conversation."
          action="Delete chat"
          onConfirm={() => deleteChat(deleting.threadId).then((ok) => ok && onDeleted?.(deleting), () => {})}
          onClose={() => setDeleting(null)}
        />
      )}
      {reporting && (
        <ReportDialog
          what="conversation"
          who={reporting.other.name}
          thanks
          onSubmit={(reason) => void reportChat(reporting.threadId, reason).catch(() => false)}
          onClose={() => setReporting(null)}
        />
      )}
    </>
  );
  return { items, mute, muted: (c: ChatTarget) => now(c).muted, remove: setDeleting, dialogs };
}

export function ChatMenu({ items, style, ref, onClose }: { items: ChatItem[]; style: CSSProperties; ref: Ref<HTMLDivElement>; onClose: () => void }) {
  return (
    <div ref={ref} role="menu" style={style} className="animate-pop absolute right-3 z-30 w-[280px] rounded-lg bg-card p-2 shadow-menu">
      {items.map((i) => (
        <button
          key={i.key}
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            i.run();
          }}
          className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-[15px] font-medium hover:bg-hover"
        >
          <span className="grid h-6 w-6 shrink-0 place-items-center text-text">{i.icon}</span>
          {i.label}
        </button>
      ))}
    </div>
  );
}
