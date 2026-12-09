import { randomUUID } from "node:crypto";
import { unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { getLive, saveReplay } from "@/lib/livevideo";
import { saveVideo } from "@/lib/media";
import { viewer } from "@/lib/session";

const TYPES = new Set(["video/webm", "video/mp4"]);
const MAX_REPLAY = 2 * 1024 ** 3;
const TOO_LONG = "Your live video was too long to save.";

const fail = (error: string, status: number) => Response.json({ error }, { status });

async function* capped(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  let size = 0;
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.length;
    if (size > MAX_REPLAY) throw new Error(TOO_LONG);
    yield part.value;
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await viewer();
  if (!me) return fail("Sign in to save your video.", 401);
  const { id } = await params;
  const live = await getLive(id);
  if (!live || live.userId !== me.id || live.status !== "ended" || live.replay) return fail("This video can't be saved.", 400);
  if (!req.body || !TYPES.has((req.headers.get("content-type") ?? "").split(";")[0])) return fail("This video can't be saved.", 415);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_REPLAY) return fail(TOO_LONG, 413);
  const file = path.join(tmpdir(), `replay-${randomUUID()}`);
  try {
    await writeFile(file, capped(req.body));
    const media = await saveVideo(file, me.id);
    await saveReplay(me.id, id, media.id);
    return Response.json({ ok: true });
  } catch (e) {
    return e instanceof Error && e.message === TOO_LONG ? fail(TOO_LONG, 413) : fail("We couldn't save your video.", 500);
  } finally {
    await unlink(file).catch(() => {});
  }
}
