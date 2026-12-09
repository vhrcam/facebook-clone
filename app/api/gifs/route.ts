import { findGifs } from "@/lib/giphy";
import { viewer } from "@/lib/session";

export async function GET(req: Request) {
  const me = await viewer();
  if (!me) return Response.json({ error: "Not signed in" }, { status: 401 });
  const params = new URL(req.url).searchParams;
  const offset = Math.min(Math.max(Math.floor(Number(params.get("offset")) || 0), 0), 4999);
  return Response.json(await findGifs(params.get("q") ?? "", offset));
}
