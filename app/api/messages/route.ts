import { isOnline } from "@/lib/live";
import { conversation, listChats, memberIds, messageFor, olderMessages, searchThread, sendTyping, unreadCount } from "@/lib/messages";
import { viewer } from "@/lib/session";
import { searchUsers } from "@/lib/users";

export async function GET(req: Request) {
  const me = await viewer();
  if (!me) return Response.json({ error: "Not signed in" }, { status: 401 });
  const p = new URL(req.url).searchParams;
  if (p.has("count")) return Response.json({ unread: await unreadCount(me.id) });
  const message = p.get("message");
  if (message) return Response.json(await messageFor(me.id, message));
  const thread = p.get("thread");
  if (thread) {
    if (!(await memberIds(thread)).includes(me.id)) return Response.json(null, { status: 404 });
    if (p.has("q")) return Response.json(await searchThread(thread, me.id, p.get("q") ?? ""));
    return Response.json(await olderMessages(thread, p.get("before"), me.id));
  }
  const id = p.get("with");
  if (id) return Response.json(await conversation(me.id, id));
  const q = p.get("people");
  if (q !== null) {
    const people = (await searchUsers(q, 10)).filter((u) => u.id !== me.id);
    return Response.json(people.map((u) => ({ ...u, online: isOnline(u.id), activeAt: null })));
  }
  const f = p.get("filter");
  const folder = f === "requests" || f === "archived" ? f : undefined;
  const [chats, unread] = await Promise.all([listChats(me.id, { unread: f === "unread", groups: f === "groups", folder }), unreadCount(me.id)]);
  return Response.json({ chats, unread });
}

export async function POST(req: Request) {
  const me = await viewer();
  if (!me) return new Response(null, { status: 401 });
  const body = await req.json().catch(() => null);
  if (typeof body?.threadId === "string") await sendTyping(body.threadId, me.id, !!body.typing);
  return new Response(null, { status: 204 });
}
