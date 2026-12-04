import "server-only";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getGroup } from "@/lib/groups";
import { currentUser } from "@/lib/session";

export async function loadGroup(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  const me = await currentUser();
  await connection();
  const group = await getGroup(decodeURIComponent(slug), me.id);
  if (!group) notFound();
  return { me, group };
}
