import { unreadCount } from "@/lib/messages";
import { currentUser } from "@/lib/session";
import { MessengerMenu } from "./MessengerMenu";

export async function MessengerButton({ className }: { className: string }) {
  const me = await currentUser();
  return <MessengerMenu key={me.id} initial={await unreadCount(me.id)} meId={me.id} className={className} />;
}
