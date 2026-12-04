"use client";

import { useCallback, useState, useTransition } from "react";
import { cancelGroupRequest, declineGroupInvite, friendsToInvite, inviteFriends, joinGroup, leaveGroup } from "@/app/(app)/groups/actions";
import { CaretDown, DotsIcon, PlusIcon } from "@/components/icons";
import type { Membership } from "@/lib/groups";
import { Confirm } from "./Confirm";
import { Dropdown } from "./Dropdown";
import { EditGroup } from "./EditGroup";
import { GroupsIcon } from "./icons";
import { InviteDialog } from "./InviteDialog";

const btn = "flex h-9 items-center gap-1.5 rounded-md px-3 text-[15px] font-semibold disabled:opacity-60";
const blue = `${btn} bg-blue text-white hover:bg-blue-hover`;
const gray = `${btn} bg-btn text-text hover:bg-press`;

export function GroupActions({ id, name, membership: initial }: { id: string; name: string; membership: Membership }) {
  const [membership, setMembership] = useState(initial);
  const [inviting, setInviting] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [pending, start] = useTransition();
  const join = () => start(async () => setMembership(await joinGroup(id)));
  const load = useCallback(() => friendsToInvite(id), [id]);

  if (membership === "admin" || membership === "member")
    return (
      <div className="flex gap-2">
        <button onClick={() => setInviting(true)} className={blue}>
          <PlusIcon width={16} height={16} />
          Invite
        </button>
        <Dropdown
          button={
            <>
              <GroupsIcon width={16} height={16} />
              Joined
              <CaretDown width={16} height={16} />
            </>
          }
          className={gray}
          items={[{ label: "Leave group", onSelect: () => setLeaving(true) }]}
        />
        {inviting && (
          <InviteDialog
            title="Invite friends to this group"
            target={`joining ${name}`}
            load={load}
            send={(ids) => inviteFriends(id, ids)}
            onClose={() => setInviting(false)}
          />
        )}
        {leaving && (
          <Confirm
            title="Leave group?"
            body={`Are you sure you want to leave ${name}?${membership === "admin" ? " If you're the only admin, another member becomes the admin." : ""}`}
            action="Leave group"
            pending={pending}
            onClose={() => setLeaving(false)}
            onConfirm={() =>
              start(async () => {
                await leaveGroup(id);
                setLeaving(false);
                setMembership("none");
              })
            }
          />
        )}
      </div>
    );
  if (membership === "requested")
    return (
      <button
        disabled={pending}
        onClick={() =>
          start(async () => {
            await cancelGroupRequest(id);
            setMembership("none");
          })
        }
        className={gray}
      >
        Cancel request
      </button>
    );
  return (
    <div className="flex gap-2">
      <button disabled={pending} onClick={join} className={blue}>
        <GroupsIcon width={16} height={16} />
        Join group
      </button>
      {membership === "invited" && (
        <button
          disabled={pending}
          onClick={() =>
            start(async () => {
              await declineGroupInvite(id);
              setMembership("none");
            })
          }
          className={gray}
        >
          Decline
        </button>
      )}
    </div>
  );
}

export function GroupMore({ group }: { group: { id: string; name: string; description: string | null; privacy: string; admin: boolean } }) {
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  return (
    <>
      <Dropdown
        label="More"
        button={<DotsIcon width={16} height={16} />}
        className="grid h-9 w-12 place-items-center rounded-md bg-btn hover:bg-press"
        items={[
          {
            label: copied ? "Link copied" : "Copy link",
            onSelect: () => {
              navigator.clipboard?.writeText(window.location.href.split("?")[0]);
              setCopied(true);
            },
          },
          ...(group.admin ? [{ label: "Edit group", onSelect: () => setEditing(true) }] : []),
        ]}
      />
      {editing && <EditGroup group={group} onClose={() => setEditing(false)} />}
    </>
  );
}
