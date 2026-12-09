import { leaveLive } from "@/lib/livevideo";
import { viewer } from "@/lib/session";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await viewer();
  if (!me) return new Response(null, { status: 401 });
  await leaveLive(me.id, (await params).id, (await req.text()).slice(0, 64));
  return new Response(null, { status: 204 });
}
