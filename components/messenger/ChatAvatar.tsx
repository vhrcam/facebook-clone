import Image from "next/image";
import { Avatar } from "@/components/Avatar";
import type { Thread } from "@/lib/messages";

export function ChatAvatar({ chat, size, online = true }: { chat: Pick<Thread, "group" | "photo" | "people">; size: number; online?: boolean }) {
  if (!chat.group) return <Avatar user={chat.people[0]} size={size} online={online && chat.people[0]?.online} />;
  const dot = Math.max(10, Math.round(size * 0.27));
  const small = Math.round(size * 0.68);
  const [a, b] = chat.people;
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      {chat.photo ? (
        <Image src={chat.photo} alt="" width={size} height={size} className="h-full w-full rounded-full object-cover" />
      ) : (
        <>
          {b && (
            <span className="absolute top-0 right-0 flex">
              <Avatar user={b} size={small} />
            </span>
          )}
          {a && (
            <span className="absolute bottom-0 left-0 flex rounded-full border-2 border-card">
              <Avatar user={a} size={small - 4} />
            </span>
          )}
        </>
      )}
      {online && chat.people.some((p) => p.online) && (
        <span className="absolute rounded-full border-2 border-card bg-green" style={{ width: dot, height: dot, right: -1, bottom: -1 }} />
      )}
    </span>
  );
}
