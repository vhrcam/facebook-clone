import { Avatar } from "@/components/Avatar";
import type { Mutual as MutualData } from "@/lib/friends";

export function Mutual({ mutual, className }: { mutual: MutualData; className?: string }) {
  if (!mutual.count) return null;
  return (
    <span className={`flex items-center gap-1.5 text-[13px] text-muted ${className ?? ""}`}>
      <span className="flex">
        {mutual.users.map((u, i) => (
          <Avatar key={u.id} user={u} size={16} className={`ring-2 ring-card ${i ? "-ml-1" : ""}`} />
        ))}
      </span>
      {mutual.count} mutual friend{mutual.count === 1 ? "" : "s"}
    </span>
  );
}
