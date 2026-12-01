import "server-only";
import { currentSessionId, normalizeEmail, RESERVED } from "./auth";
import { run } from "./db";

export type Account = { email: string; firstName: string; lastName: string; username: string; defaultAudience: string; theme: string };

export async function getAccount(userId: string): Promise<Account> {
  const { rows } = await run("select email, first_name, last_name, username, default_audience, theme from users where id = ?", [userId]);
  const r = rows[0];
  return {
    email: r.email as string,
    firstName: r.first_name as string,
    lastName: r.last_name as string,
    username: r.username as string,
    defaultAudience: r.default_audience as string,
    theme: r.theme as string,
  };
}

const NAME = /^[\p{L}][\p{L}' .-]{0,49}$/u;

export function nameError(first: string, last: string) {
  if (!first || !last) return "Please enter your first and last name.";
  if (!NAME.test(first) || !NAME.test(last) || /([.'-])\1/.test(first + last)) {
    return "Names on Facebook can't have too many characters, unusual capitalization, punctuation, characters or random words.";
  }
  return null;
}

export async function usernameError(userId: string, username: string) {
  if (!/^[a-z0-9.]+$/.test(username)) return "Usernames can only contain letters (a-z), numbers (0-9) and periods (.).";
  if (username.length < 5) return "Your username must be at least 5 characters long.";
  if (RESERVED.has(username) || username.startsWith(".") || username.endsWith(".")) return "This username isn't available. Please try another.";
  const { rows } = await run("select 1 from users where username = ? and id != ?", [username, userId]);
  return rows.length ? "This username isn't available. Please try another." : null;
}

export async function emailError(userId: string, email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address.";
  const { rows } = await run("select 1 from users where email = ? and id != ?", [normalizeEmail(email), userId]);
  return rows.length ? "This email is already in use." : null;
}

export async function updateAccount(userId: string, fields: Partial<Record<"first_name" | "last_name" | "username" | "email" | "default_audience", string>>) {
  const entries = Object.entries(fields);
  if (!entries.length) return;
  await run(`update users set ${entries.map(([k]) => `${k} = ?`).join(", ")} where id = ?`, [...entries.map(([, v]) => v), userId]);
}

export async function listSessions(userId: string) {
  const current = await currentSessionId();
  const { rows } = await run("select id, created_at from sessions where user_id = ? and expires_at > strftime('%s', 'now') * 1000 order by created_at desc", [
    userId,
  ]);
  return rows.map((r) => ({ id: r.id as string, createdAt: Number(r.created_at), current: r.id === current }));
}
