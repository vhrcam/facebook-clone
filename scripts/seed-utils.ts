import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const TEST_EMAIL = "tot@example.com";
export const PASSWORD = "test1234";
export const DAY = 86_400_000;

const CACHE = path.join(process.cwd(), "uploads", ".cache");

export function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = <T,>(r: () => number, list: readonly T[]) => list[Math.floor(r() * list.length)];

export async function fetchCached(url: string) {
  const file = path.join(CACHE, createHash("sha1").update(url).digest("hex"));
  try {
    return await readFile(file);
  } catch {}
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { redirect: "follow" }).catch(() => null);
    if (res?.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      await mkdir(CACHE, { recursive: true });
      await writeFile(file, buf);
      return buf;
    }
  }
  return null;
}

export async function inPool<T>(items: T[], size: number, fn: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(Array.from({ length: size }, async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) await fn(item);
  }));
}
