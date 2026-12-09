import { endLive } from "@/lib/livevideo";
import { viewer } from "@/lib/session";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await viewer();
  if (!me) return new Response(null, { status: 401 });
  await endLive(me.id, (await params).id);
  return new Response(null, { status: 204 });
}
