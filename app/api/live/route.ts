import { currentSessionId } from "@/lib/auth";
import { endCallsFor } from "@/lib/calls";
import { friendIds } from "@/lib/friends";
import { isOnline, onSessionEnd, publish, subscribe, type LiveEvent } from "@/lib/live";
import { endLivesFor, leaveLivesFor } from "@/lib/livevideo";
import { viewer } from "@/lib/session";
import { touchActive } from "@/lib/users";

export async function GET(req: Request) {
  const [user, sessionId] = await Promise.all([viewer(), currentSessionId()]);
  if (!user || !sessionId) return new Response("Unauthorized", { status: 401 });
  const friends = await friendIds(user.id);
  const encoder = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream({
    start(controller) {
      const send = (chunk: string) => {
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          cleanup();
        }
      };
      const sendEvent = (event: LiveEvent) => send(`data: ${JSON.stringify(event)}\n\n`);
      const wasOnline = isOnline(user.id);
      const unsubscribe = subscribe(user.id, sendEvent);
      const offSessionEnd = onSessionEnd(sessionId, () => {
        sendEvent({ type: "signed_out" });
        cleanup();
      });
      const ping = setInterval(() => send(": ping\n\n"), 25_000);

      cleanup = () => {
        cleanup = () => {};
        clearInterval(ping);
        unsubscribe();
        offSessionEnd();
        if (!isOnline(user.id)) {
          publish(friends, { type: "presence", userId: user.id, online: false });
          touchActive(user.id).catch(() => {});
          endCallsFor(user.id).catch(() => {});
          endLivesFor(user.id).catch(() => {});
          leaveLivesFor(user.id).catch(() => {});
        }
        try {
          controller.close();
        } catch {}
      };

      if (!wasOnline) publish(friends, { type: "presence", userId: user.id, online: true });
      send("retry: 3000\n\n");
      req.signal.addEventListener("abort", () => cleanup());
      if (req.signal.aborted) cleanup();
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
