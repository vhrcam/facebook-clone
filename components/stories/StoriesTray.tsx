import { currentUser } from "@/lib/session";
import { storyTray } from "@/lib/stories";
import { TrayRow } from "./TrayRow";

export async function StoriesTray() {
  const me = await currentUser();
  return <TrayRow me={{ id: me.id, name: me.name, avatar: me.avatar }} authors={await storyTray(me.id)} />;
}

export function StoriesTraySkeleton() {
  return (
    <div className="mb-4 flex gap-2 overflow-hidden">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="h-[230px] w-[calc((100%-32px)/5)] min-w-[108px] shrink-0 animate-pulse rounded-lg bg-card shadow-card" />
      ))}
    </div>
  );
}
