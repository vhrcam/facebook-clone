import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { run } from "./db";
import { closeSessions } from "./live";
import { hashPassword } from "./password";

export { checkPassword, hashPassword } from "./password";

export const SESSION_COOKIE = "session";
export const THEME_COOKIE = "theme";
const DAY = 86_400_000;

export const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export async function findLogin(email: string) {
  const { rows } = await run("select id, password_hash, theme from users where email = ?", [normalizeEmail(email)]);
  const r = rows[0];
  return r ? { id: r.id as string, passwordHash: r.password_hash as string, theme: r.theme as string } : null;
}

export const RESERVED = new Set(
  "home login signup logout friends messages notifications search settings saved stories photo media api watch marketplace gaming groups memories reels feeds dating meta-ai events pages p menu unavailable help privacy terms live".split(" "),
);

export async function uniqueUsername(first: string, last: string) {
  const base = `${first}.${last}`.toLowerCase().normalize("NFKD").replace(/[^a-z0-9.]/g, "").replace(/\.+/g, ".").replace(/^\.|\.$/g, "") || "user";
  for (let n = 0; ; n++) {
    const name = n ? `${base}.${n + Math.floor(Math.random() * 900 + 100)}` : base;
    if (RESERVED.has(name)) continue;
    const { rows } = await run("select 1 from users where username = ?", [name]);
    if (!rows.length) return name;
  }
}

export type NewUser = { firstName: string; lastName: string; email: string; password: string; birthday: string; gender: string };

export async function createUser(u: NewUser) {
  const id = randomUUID();
  await run(
    "insert into users (id, email, password_hash, first_name, last_name, username, birthday, gender, created_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [id, normalizeEmail(u.email), await hashPassword(u.password), u.firstName, u.lastName, await uniqueUsername(u.firstName, u.lastName), u.birthday, u.gender, Date.now()],
  );
  return id;
}

export async function startSession(userId: string, theme = "light") {
  await endSession();
  const token = randomBytes(32).toString("base64url");
  const expires = Date.now() + 90 * DAY;
  await run("insert into sessions (id, user_id, expires_at, created_at) values (?, ?, ?, ?)", [tokenHash(token), userId, expires, Date.now()]);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expires),
  });
  await setThemeCookie(theme);
}

export async function setThemeCookie(theme: string) {
  (await cookies()).set(THEME_COOKIE, theme, { sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await run("delete from sessions where id = ?", [tokenHash(token)]);
    closeSessions([tokenHash(token)]);
  }
  jar.delete(SESSION_COOKIE);
}

export async function setPassword(userId: string, password: string) {
  await run("update users set password_hash = ? where id = ?", [await hashPassword(password), userId]);
}

export async function passwordHashOf(userId: string) {
  const { rows } = await run("select password_hash from users where id = ?", [userId]);
  return (rows[0]?.password_hash as string) ?? "";
}

export async function currentSessionId() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? tokenHash(token) : null;
}

export async function endOtherSessions(userId: string) {
  const { rows } = await run("delete from sessions where user_id = ? and id != ? returning id", [userId, (await currentSessionId()) ?? ""]);
  closeSessions(rows.map((r) => r.id as string));
}

export async function endSessionById(userId: string, id: string) {
  const { rowsAffected } = await run("delete from sessions where id = ? and user_id = ?", [id, userId]);
  if (rowsAffected) closeSessions([id]);
}
