"use client";

import { useCallback, useState, useTransition } from "react";
import { cancelEvent, eventFriends, inviteToEvent } from "@/app/(app)/events/actions";
import { Confirm } from "@/components/groups/Confirm";
import { Dropdown } from "@/components/groups/Dropdown";
import { InviteDialog } from "@/components/groups/InviteDialog";
import { DotsIcon } from "@/components/icons";
import type { Rsvp } from "@/lib/events";
import { EventIcon } from "./icons";
import { RsvpPair } from "./RsvpButton";

const gray = "flex h-9 items-center gap-1.5 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press disabled:opacity-60";

export function EventActions({ id, name, rsvp, host, past }: { id: string; name: string; rsvp: Rsvp; host: boolean; past: boolean }) {
  const [inviting, setInviting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const load = useCallback(() => eventFriends(id), [id]);
  return (
    <div className="flex flex-wrap gap-2">
      {!host && !past && <RsvpPair eventId={id} rsvp={rsvp} />}
      {!past && (
        <button onClick={() => setInviting(true)} className={gray}>
          <EventIcon name="envelope" width={16} height={16} />
          Invite
        </button>
      )}
      <Dropdown
        label="More"
        button={<DotsIcon width={16} height={16} />}
        className="grid h-9 w-12 place-items-center rounded-md bg-btn hover:bg-press"
        items={[
          {
            label: copied ? "Link copied" : "Copy link",
            onSelect: () => {
              navigator.clipboard?.writeText(window.location.href);
              setCopied(true);
            },
          },
          ...(host ? [{ label: "Cancel event", onSelect: () => setCancelling(true) }] : []),
        ]}
      />
      {inviting && (
        <InviteDialog title="Invite friends" target={name} load={load} send={(ids) => inviteToEvent(id, ids)} onClose={() => setInviting(false)} />
      )}
      {cancelling && (
        <Confirm
          title="Cancel event?"
          body={`${name} will be removed for everyone who responded or was invited. You can't undo this.`}
          action="Cancel event"
          pending={pending}
          onClose={() => setCancelling(false)}
          onConfirm={() => start(() => cancelEvent(id))}
        />
      )}
    </div>
  );
}
