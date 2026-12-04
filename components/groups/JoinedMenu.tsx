"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { leaveGroup } from "@/app/(app)/groups/actions";
import { DotsIcon } from "@/components/icons";
import { Confirm } from "./Confirm";
import { Dropdown } from "./Dropdown";

export function JoinedMenu({ groupId, slug }: { groupId: string; slug: string }) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const [pending, start] = useTransition();
  return (
    <>
      <Dropdown
        label="More"
        button={<DotsIcon width={16} height={16} />}
        className="grid h-9 w-12 place-items-center rounded-md bg-btn hover:bg-press"
        items={[
          { label: "View group", onSelect: () => router.push(`/groups/${slug}`) },
          { label: "Leave group", onSelect: () => setLeaving(true) },
        ]}
      />
      {leaving && (
        <Confirm
          title="Leave group?"
          body="Are you sure you want to leave this group? You can always join it again later."
          action="Leave group"
          pending={pending}
          onClose={() => setLeaving(false)}
          onConfirm={() =>
            start(async () => {
              await leaveGroup(groupId);
              setLeaving(false);
            })
          }
        />
      )}
    </>
  );
}
