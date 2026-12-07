import "server-only";
import { randomUUID } from "node:crypto";
import { run } from "./db";

export type ReportKind = "ad" | "story" | "chat";

export async function report(reporterId: string, kind: ReportKind, targetId: string, reason: string) {
  const why = reason.trim().slice(0, 120);
  if (!why) return false;
  await run("insert into reports (id, reporter_id, kind, target_id, reason, created_at) values (?, ?, ?, ?, ?, ?)", [randomUUID(), reporterId, kind, targetId, why, Date.now()]);
  return true;
}
