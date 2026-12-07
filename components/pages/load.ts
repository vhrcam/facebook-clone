import "server-only";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { getPage } from "@/lib/pages";
import { currentUser } from "@/lib/session";

export const loadPage = cache(async (slug: string) => {
  const me = await currentUser();
  await connection();
  const page = await getPage(decodeURIComponent(slug), me.id);
  if (!page) notFound();
  return { me, page };
});
