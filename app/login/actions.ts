"use server";

import { redirect } from "next/navigation";
import { checkPassword, endSession, findLogin, startSession } from "@/lib/auth";

export type SignInState = { email: string; error?: { field: "email" | "password"; message: string } } | null;

const safeNext = (next: string) => (next.startsWith("/") && !next.startsWith("//") ? next : "/");

export async function signIn(_: SignInState, form: FormData): Promise<SignInState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email) return { email, error: { field: "email", message: "Enter your email address or mobile number." } };
  const user = await findLogin(email);
  if (!user) {
    return { email, error: { field: "email", message: "The email address or mobile number you entered isn't connected to an account." } };
  }
  if (!password || !(await checkPassword(password, user.passwordHash))) {
    return { email, error: { field: "password", message: "The password you've entered is incorrect." } };
  }
  await startSession(user.id, user.theme);
  redirect(safeNext(String(form.get("next") ?? "/")));
}

export async function signOut() {
  await endSession();
  redirect("/");
}
