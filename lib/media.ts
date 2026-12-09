import "server-only";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { run } from "./db";

export const UPLOADS = path.join(process.cwd(), "uploads");
export const MAX_UPLOAD = 10 * 1024 * 1024;
export const MAX_VIDEO = 100 * 1024 * 1024;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic", "image/heif", "image/avif"]);
const VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const AUDIO_TYPES = new Set(["audio/webm", "audio/ogg", "audio/mp4", "audio/mpeg", "audio/wav", "audio/x-m4a", "audio/aac"]);
const FFMPEG = process.env.FFMPEG_PATH ?? "ffmpeg";
const FFPROBE = process.env.FFPROBE_PATH ?? "ffprobe";
const exec = promisify(execFile);

export type Media = { id: string; url: string; width: number; height: number; video?: { duration: number; poster: string | null }; audio?: { duration: number } };

export const mediaUrl = (id: string | null | undefined) => (id ? `/media/${id}` : null);

export async function saveUpload(file: File, ownerId: string): Promise<Media> {
  if (AUDIO_TYPES.has(file.type.split(";")[0])) {
    if (file.size > MAX_UPLOAD) throw new Error("Voice clips can be up to 10 MB.");
    return saveAudio(Buffer.from(await file.arrayBuffer()), ownerId);
  }
  if (VIDEO_TYPES.has(file.type)) {
    if (file.size > MAX_VIDEO) throw new Error("Videos can be up to 100 MB.");
    return saveVideo(Buffer.from(await file.arrayBuffer()), ownerId, { type: file.type });
  }
  if (!TYPES.has(file.type) || file.size > MAX_UPLOAD) throw new Error("This file type isn't supported.");
  return saveImage(Buffer.from(await file.arrayBuffer()), ownerId, { gif: file.type === "image/gif" });
}

async function probe(file: string) {
  const { stdout } = await exec(FFPROBE, [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height:stream_side_data=rotation:format=duration",
    "-of", "json", file,
  ]);
  const info = JSON.parse(stdout) as {
    streams?: { width?: number; height?: number; side_data_list?: { rotation?: number }[] }[];
    format?: { duration?: string };
  };
  const stream = info.streams?.[0] ?? {};
  const turned = Math.abs(Number(stream.side_data_list?.find((d) => d.rotation !== undefined)?.rotation ?? 0)) === 90;
  const [w, h] = [Number(stream.width) || 1, Number(stream.height) || 1];
  return { width: turned ? h : w, height: turned ? w : h, duration: Math.round(Number(info.format?.duration ?? 0) * 1000) };
}

export async function saveAudio(input: Buffer, ownerId: string, opts: { folder?: string } = {}): Promise<Media> {
  const id = randomUUID();
  const folder = opts.folder ?? new Date().toISOString().slice(0, 7);
  const dir = path.join(UPLOADS, folder);
  await mkdir(dir, { recursive: true });
  const rel = `${folder}/${id}.m4a`;
  const source = path.join(dir, `${id}.source`);
  await writeFile(source, input);
  try {
    await exec(FFMPEG, ["-v", "error", "-y", "-i", source, "-vn", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", path.join(UPLOADS, rel)]);
  } finally {
    await unlink(source).catch(() => {});
  }
  const { duration } = await probe(path.join(UPLOADS, rel));
  await run("insert into media (id, owner_id, path, mime, width, height, duration, created_at) values (?, ?, ?, 'audio/mp4', 0, 0, ?, ?)", [id, ownerId, rel, duration, Date.now()]);
  return { id, url: `/media/${id}`, width: 0, height: 0, audio: { duration } };
}

export async function saveVideo(input: Buffer | string, ownerId: string, opts: { type?: string; folder?: string } = {}): Promise<Media> {
  const id = randomUUID();
  const folder = opts.folder ?? new Date().toISOString().slice(0, 7);
  const dir = path.join(UPLOADS, folder);
  await mkdir(dir, { recursive: true });
  const rel = `${folder}/${id}.mp4`;
  const target = path.join(UPLOADS, rel);
  const onDisk = typeof input === "string";
  if (!onDisk && (!opts.type || opts.type === "video/mp4")) await writeFile(target, input);
  else {
    const source = onDisk ? input : path.join(dir, `${id}.source`);
    if (!onDisk) await writeFile(source, input);
    try {
      await exec(FFMPEG, ["-v", "error", "-y", "-i", source, "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p", "-c:a", "aac", "-movflags", "+faststart", target]);
    } finally {
      if (!onDisk) await unlink(source).catch(() => {});
    }
  }
  const { width, height, duration } = await probe(target);
  let posterId: string | null = null;
  try {
    const { stdout } = await exec(
      FFMPEG,
      ["-v", "error", "-ss", String(Math.min(1, duration / 2000)), "-i", target, "-frames:v", "1", "-f", "image2", "-c:v", "mjpeg", "pipe:1"],
      { encoding: "buffer", maxBuffer: 20 * 1024 * 1024 },
    );
    posterId = (await saveImage(stdout, ownerId, { folder })).id;
  } catch {}
  await run("insert into media (id, owner_id, path, mime, width, height, duration, poster_id, created_at) values (?, ?, ?, 'video/mp4', ?, ?, ?, ?, ?)", [
    id,
    ownerId,
    rel,
    width,
    height,
    duration,
    posterId,
    Date.now(),
  ]);
  return { id, url: `/media/${id}`, width, height, video: { duration, poster: mediaUrl(posterId) } };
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

export async function videoInfo(ids: string[]) {
  const map = new Map<string, { duration: number; poster: string | null }>();
  if (!ids.length) return map;
  const { rows } = await run(`select id, duration, poster_id from media where mime like 'video/%' and id in (${ids.map(() => "?").join(", ")})`, ids);
  for (const r of rows) map.set(r.id as string, { duration: Number(r.duration ?? 0), poster: mediaUrl(r.poster_id as string | null) });
  return map;
}
