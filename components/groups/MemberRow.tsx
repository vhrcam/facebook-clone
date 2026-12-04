import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { PersonActions } from "@/components/search/PersonActions";
import type { Member } from "@/lib/groups";

export function MemberRow({ member, sub, action }: { member: Pick<Member, "id" | "name" | "username" | "avatar" | "rel">; sub: string; action?: ReactNode }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <Link href={`/${member.username}`}>
        <Avatar user={member} size={60} />
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={`/${member.username}`} className="text-[15px] font-semibold hover:underline">
          {member.name}
        </Link>
        <p className="text-[13px] text-muted">{sub}</p>
      </div>
      {action ?? <PersonActions userId={member.id} rel={member.rel} />}
    </li>
  );
}
