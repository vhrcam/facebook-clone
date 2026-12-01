"use server";

import { refresh } from "next/cache";
import { emailError, nameError, updateAccount, usernameError } from "@/lib/account";
import { normalizeEmail } from "@/lib/auth";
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
