import { feedPage, parseSource } from "@/lib/feed";
import { viewer } from "@/lib/session";

export async function GET(req: Request) {
  const me = await viewer();
  if (!me) return Response.json({ error: "Not signed in" }, { status: 401 });
  const params = new URL(req.url).searchParams;
  return Response.json(await feedPage(parseSource(params), me.id, params.get("cursor")));
}
