"use server";

import { setThemeCookie } from "@/lib/auth";
import { run } from "@/lib/db";
import { currentUser } from "@/lib/session";

export async function setTheme(theme: "light" | "dark" | "auto") {
  if (!["light", "dark", "auto"].includes(theme)) return;
  const user = await currentUser();
  await run("update users set theme = ? where id = ?", [theme, user.id]);
  await setThemeCookie(theme);
}
