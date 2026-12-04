import "server-only";
import { randomUUID } from "node:crypto";
import { run } from "./db";

export async function saveReport(userId: string, text: string, page: string | null) {
  await run("insert into problem_reports (id, user_id, text, page, created_at) values (?, ?, ?, ?, ?)", [randomUUID(), userId, text, page, Date.now()]);
}

export async function myReports(userId: string) {
  const { rows } = await run("select id, text, page, created_at from problem_reports where user_id = ? order by created_at desc", [userId]);
  return rows.map((r) => ({ id: r.id as string, text: r.text as string, page: (r.page as string | null) ?? null, at: Number(r.created_at) }));
}
