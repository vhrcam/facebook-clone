"use server";

import { saveReport } from "@/lib/reports";
import { currentUser } from "@/lib/session";

export async function reportProblem(text: string, page: string) {
  const me = await currentUser();
  const clean = text.trim().slice(0, 5000);
  if (!clean) return false;
  await saveReport(me.id, clean, page.slice(0, 300) || null);
  return true;
}
