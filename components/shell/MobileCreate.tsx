"use client";

import { useRouter } from "next/navigation";
import { Dropdown } from "@/components/groups/Dropdown";
import { PlusIcon } from "@/components/icons";

export function MobileCreate({ className }: { className: string }) {
  const router = useRouter();
  return (
    <Dropdown
      label="Create"
      button={<PlusIcon width={20} height={20} />}
      className={className}
      items={[
        { label: "Post", onSelect: () => window.dispatchEvent(new Event("fb:compose")) },
        { label: "Story", onSelect: () => router.push("/stories/create") },
        { label: "Group", onSelect: () => router.push("/groups/create") },
        { label: "Event", onSelect: () => router.push("/events/create") },
        { label: "Marketplace listing", onSelect: () => router.push("/marketplace/create/item") },
      ]}
    />
  );
}
