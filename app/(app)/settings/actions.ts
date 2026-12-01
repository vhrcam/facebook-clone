"use server";

import { refresh } from "next/cache";
import { emailError, nameError, updateAccount, usernameError } from "@/lib/account";
import { checkPassword, endOtherSessions, normalizeEmail, passwordHashOf, setPassword } from "@/lib/auth";
import { run } from "@/lib/db";
import { currentUser } from "@/lib/session";

export type FormState = { error?: string; saved?: number } | null;

const field = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export async function saveName(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  const [first, last] = [field(form, "first"), field(form, "last")];
  const error = nameError(first, last);
  if (error) return { error };
  await updateAccount(user.id, { first_name: first, last_name: last });
  refresh();
  return { saved: Date.now() };
}

export async function saveUsername(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  const username = field(form, "username").toLowerCase();
  const error = await usernameError(user.id, username);
  if (error) return { error };
  await updateAccount(user.id, { username });
  refresh();
  return { saved: Date.now() };
}

export async function saveEmail(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  const email = field(form, "email");
  const error = await emailError(user.id, email);
  if (error) return { error };
  await updateAccount(user.id, { email: normalizeEmail(email) });
  refresh();
  return { saved: Date.now() };
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  const [current, next, again] = ["current", "next", "again"].map((k) => String(form.get(k) ?? ""));
  if (!(await checkPassword(current, await passwordHashOf(user.id)))) return { error: "The password you entered is incorrect." };
  if (next.length < 6) return { error: "Your new password must be at least 6 characters." };
  if (next !== again) return { error: "The passwords you entered don't match." };
  if (next === current) return { error: "Please choose a new password that you haven't used before." };
  await setPassword(user.id, next);
  await endOtherSessions(user.id);
  refresh();
  return { saved: Date.now() };
}

export async function logOutSession(id: string) {
  const user = await currentUser();
  await run("delete from sessions where id = ? and user_id = ?", [id, user.id]);
  refresh();
}

export async function logOutOtherSessions() {
  const user = await currentUser();
  await endOtherSessions(user.id);
  refresh();
}
