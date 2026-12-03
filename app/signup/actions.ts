"use server";

import { createUser, findLogin, startSession } from "@/lib/auth";

export type SignUpErrors = Partial<Record<"name" | "birthday" | "gender" | "email" | "password", string>>;
export type SignUpState = { values: Record<string, string>; errors: SignUpErrors; done?: boolean } | null;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signUp(_: SignUpState, form: FormData): Promise<SignUpState> {
  const v = Object.fromEntries(["first", "last", "month", "day", "year", "gender", "email", "password"].map((k) => [k, String(form.get(k) ?? "").trim()]));
  const errors: SignUpErrors = {};
  if (!v.first || !v.last) errors.name = "What's your name?";
  const [y, m, d] = [Number(v.year), Number(v.month), Number(v.day)];
  const born = new Date(y, m - 1, d);
  const age = (Date.now() - born.getTime()) / (365.25 * 86_400_000);
  if (!y || !m || !d || born.getMonth() !== m - 1) errors.birthday = "Select your birthday.";
  else if (age < 13 || age > 120) errors.birthday = "It looks like you entered the wrong info. Please be sure to use your real birthday.";
  if (!["female", "male", "custom"].includes(v.gender)) errors.gender = "Please choose a gender. You can change who can see this later.";
  if (!EMAIL.test(v.email)) errors.email = "Enter a valid email address.";
  else if (await findLogin(v.email)) errors.email = "There's already an account with this email address.";
  if (v.password.length < 6) errors.password = "Enter a combination of at least six numbers, letters and punctuation marks (like ! and &).";
  if (Object.keys(errors).length) return { values: { ...v, password: "" }, errors };

  const id = await createUser({
    firstName: v.first,
    lastName: v.last,
    email: v.email,
    password: v.password,
    birthday: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
    gender: v.gender,
  });
  await startSession(id);
  return { values: {}, errors: {}, done: true };
}
