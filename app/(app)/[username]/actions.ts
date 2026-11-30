"use server";

import { randomUUID } from "node:crypto";
import { refresh } from "next/cache";
import { batch } from "@/lib/db";
import { saveUpload } from "@/lib/media";
import { currentUser } from "@/lib/session";

export async function changeProfilePhoto(kind: "avatar" | "cover", form: FormData) {
  const user = await currentUser();
  const file = form.get("photo");
  if (!(file instanceof File) || !file.size) return;
  const media = await saveUpload(file, user.id);
  const postId = randomUUID();
  await batch([
    { sql: `update users set ${kind === "avatar" ? "avatar_id" : "cover_id"} = ? where id = ?`, args: [media.id, user.id] },
    { sql: "insert into posts (id, author_id, kind, audience, created_at) values (?, ?, ?, 'public', ?)", args: [postId, user.id, kind, Date.now()] },
    { sql: "insert into post_media (post_id, media_id, position) values (?, ?, 0)", args: [postId, media.id] },
  ]);
  refresh();
}

const clean = (v: FormDataEntryValue | null, max = 100) => String(v ?? "").trim().slice(0, max) || null;

export async function updateDetails(form: FormData) {
  const user = await currentUser();
  await batch([
    {
      sql: "update users set bio = ?, city = ?, hometown = ?, work = ?, school = ? where id = ?",
      args: [clean(form.get("bio"), 101), clean(form.get("city")), clean(form.get("hometown")), clean(form.get("work")), clean(form.get("school")), user.id],
    },
  ]);
  refresh();
}
