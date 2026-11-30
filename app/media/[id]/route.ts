import { readFile } from "node:fs/promises";
import { mediaFile } from "@/lib/media";

export async function GET(_: Request, ctx: RouteContext<"/media/[id]">) {
  const { id } = await ctx.params;
  const media = /^[0-9a-f-]{36}$/.test(id) ? await mediaFile(id) : null;
  const body = media && (await readFile(media.file).catch(() => null));
  if (!media || !body) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(body), {
    headers: { "Content-Type": media.mime, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
