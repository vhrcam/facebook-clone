import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { run } from "./db";

export const UPLOADS = path.join(process.cwd(), "uploads");
export const MAX_UPLOAD = 10 * 1024 * 1024;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic", "image/heif", "image/avif"]);

export type Media = { id: string; url: string; width: number; height: number };

export const mediaUrl = (id: string | null | undefined) => (id ? `/media/${id}` : null);

export async function saveUpload(file: File, ownerId: string): Promise<Media> {
  if (!TYPES.has(file.type) || file.size > MAX_UPLOAD) throw new Error("This file type isn't supported.");
  return saveImage(Buffer.from(await file.arrayBuffer()), ownerId, { gif: file.type === "image/gif" });
}

export async function saveImage(input: Buffer, ownerId: string, opts: { gif?: boolean; max?: number; folder?: string } = {}): Promise<Media> {
  const sharp = (await import("sharp")).default;
  const id = randomUUID();
  let out: Buffer, width: number, height: number, mime: string, ext: string;
  if (opts.gif) {
    const meta = await sharp(input, { animated: true }).metadata();
    [out, width, height, mime, ext] = [input, meta.width ?? 1, meta.pageHeight ?? meta.height ?? 1, "image/gif", "gif"];
  } else {
    const max = opts.max ?? 2048;
    const { data, info } = await sharp(input)
      .rotate()
      .resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });
    [out, width, height, mime, ext] = [data, info.width, info.height, "image/jpeg", "jpg"];
  }
  const folder = opts.folder ?? new Date().toISOString().slice(0, 7);
  await mkdir(path.join(UPLOADS, folder), { recursive: true });
  const rel = `${folder}/${id}.${ext}`;
  await writeFile(path.join(UPLOADS, rel), out);
  await run("insert into media (id, owner_id, path, mime, width, height, created_at) values (?, ?, ?, ?, ?, ?, ?)", [
    id,
    ownerId,
    rel,
    mime,
    width,
    height,
    Date.now(),
  ]);
  return { id, url: `/media/${id}`, width, height };
}

export async function mediaFile(id: string) {
  const { rows } = await run("select path, mime from media where id = ?", [id]);
  const r = rows[0];
  return r ? { file: path.join(UPLOADS, r.path as string), mime: r.mime as string } : null;
}
