"use client";

import { useCallback, useState } from "react";
import { friendsToInvite, inviteToPage } from "@/app/(app)/pages/actions";
import { Dropdown } from "@/components/groups/Dropdown";
import { InviteDialog } from "@/components/groups/InviteDialog";
import { DotsIcon, PencilIcon, PersonAddIcon } from "@/components/icons";
import { EditPage, type EditablePage } from "./EditPage";
import { FollowButton } from "./FollowButton";
import { LinkIcon } from "./icons";

const gray = "flex h-9 items-center gap-1.5 rounded-md bg-btn px-3 text-[15px] font-semibold text-text hover:bg-press";

export function EditPageButton({ page, label, className = gray }: { page: EditablePage; label: string; className?: string }) {
  const [editing, setEditing] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setEditing(true)} className={className}>
        <PencilIcon width={16} height={16} />
        {label}
      </button>
      {editing && <EditPage page={page} onClose={() => setEditing(false)} />}
    </>
  );
}

export function PageActions({ page }: { page: EditablePage & { own: boolean; following: boolean } }) {
  const [inviting, setInviting] = useState(false);
  const [copied, setCopied] = useState(false);
  const load = useCallback(() => friendsToInvite(page.id), [page.id]);
  const send = useCallback((ids: string[]) => inviteToPage(page.id, ids), [page.id]);
  const canInvite = page.own || page.following;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {page.own ? (
        <>
          <button type="button" onClick={() => setInviting(true)} className="flex h-9 items-center gap-1.5 rounded-md bg-blue px-3 text-[15px] font-semibold text-white hover:bg-blue-hover">
            <PersonAddIcon width={16} height={16} />
            Invite
          </button>
          <EditPageButton page={page} label="Edit" />
        </>
      ) : (
        <FollowButton pageId={page.id} following={page.following} primary />
      )}
      <Dropdown
        label="More options"
        button={<DotsIcon width={20} height={20} />}
        className="grid h-9 w-12 place-items-center rounded-md bg-btn text-text hover:bg-press"
        items={[
          ...(canInvite ? [{ label: "Invite friends", icon: <PersonAddIcon width={18} height={18} />, onSelect: () => setInviting(true) }] : []),
          {
            label: copied ? "Link copied" : "Copy link",
            icon: <LinkIcon width={18} height={18} />,
            onSelect: () => {
              navigator.clipboard?.writeText(`${location.origin}/p/${page.slug}`);
              setCopied(true);
            },
          },
        ]}
      />
      {inviting && <InviteDialog title="Invite friends to follow this Page" target={`following ${page.name}`} load={load} send={send} onClose={() => setInviting(false)} />}
    </div>
  );
}
