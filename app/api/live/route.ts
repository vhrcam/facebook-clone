import { friendIds } from "@/lib/friends";
import { isOnline, publish, subscribe, type LiveEvent } from "@/lib/live";
import { viewer } from "@/lib/session";
import { touchActive } from "@/lib/users";

export async function GET(req: Request) {
  const user = await viewer();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const encoder = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream({
    async start(controller) {
      const send = (chunk: string) => {
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          cleanup();
        }
      };
      const wasOnline = isOnline(user.id);
      const unsubscribe = subscribe(user.id, (event: LiveEvent) => send(`data: ${JSON.stringify(event)}\n\n`));
      const ping = setInterval(() => send(": ping\n\n"), 25_000);
      const friends = await friendIds(user.id);
      if (!wasOnline) publish(friends, { type: "presence", userId: user.id, online: true });
      send("retry: 3000\n\n");

      cleanup = () => {
        cleanup = () => {};
        clearInterval(ping);
        unsubscribe();
        if (!isOnline(user.id)) {
          publish(friends, { type: "presence", userId: user.id, online: false });
          touchActive(user.id).catch(() => {});
        }
        try {
          controller.close();
        } catch {}
      };
      req.signal.addEventListener("abort", () => cleanup());
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
