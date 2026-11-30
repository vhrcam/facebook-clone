import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, tokenHash } from "./auth";
import { run } from "./db";
import { mediaUrl } from "./media";

export type User = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  name: string;
  avatar: string | null;
  cover: string | null;
  gender: string;
  theme: string;
  defaultAudience: string;
};

export const viewer = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const { rows } = await run(
    `select u.id, u.username, u.first_name, u.last_name, u.avatar_id, u.cover_id, u.gender, u.theme, u.default_audience
     from sessions s join users u on u.id = s.user_id where s.id = ? and s.expires_at > strftime('%s', 'now') * 1000`,
    [tokenHash(token)],
  );
  const r = rows[0];
  if (!r) return null;
  return {
    id: r.id as string,
    username: r.username as string,
    firstName: r.first_name as string,
    lastName: r.last_name as string,
    name: `${r.first_name} ${r.last_name}`,
    avatar: mediaUrl(r.avatar_id as string | null),
    cover: mediaUrl(r.cover_id as string | null),
    gender: r.gender as string,
    theme: r.theme as string,
    defaultAudience: r.default_audience as string,
  };
});

export const currentUser = cache(async (): Promise<User> => {
  const user = await viewer();
  if (!user) redirect("/login");
  return user;
});
