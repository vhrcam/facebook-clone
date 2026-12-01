import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Avatar } from "@/components/Avatar";
import { BirthdayWish } from "@/components/friends/BirthdayWish";
import { BirthdayColor } from "@/components/shell/SidebarIcons";
import { friendBirthdays } from "@/lib/friends";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Birthdays" };

const card = "rounded-lg bg-card p-4 shadow-card";
const DAY = 86_400_000;

function nextBirthday(birthday: string, today: Date) {
  const [, m, d] = birthday.split("-").map(Number);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let next = new Date(today.getFullYear(), m - 1, d);
  if (next < start) next = new Date(today.getFullYear() + 1, m - 1, d);
  return { date: next, days: Math.round((next.getTime() - start.getTime()) / DAY) };
}

async function Birthdays() {
  await connection();
  const user = await currentUser();
  const today = new Date();
  const people = (await friendBirthdays(user.id))
    .map((p) => ({ ...p, ...nextBirthday(p.birthday, today) }))
    .sort((a, b) => a.days - b.days);
  const todays = people.filter((p) => p.days === 0);
  const upcoming = people.filter((p) => p.days > 0 && p.days <= 7);
  const later = people.filter((p) => p.days > 7);
  const months = new Map<string, typeof later>();
  for (const p of later) {
    const key = p.date.toLocaleDateString("en-US", { month: "long", ...(p.date.getFullYear() !== today.getFullYear() ? { year: "numeric" } : {}) });
    months.set(key, [...(months.get(key) ?? []), p]);
  }
  return (
    <div className="space-y-4">
      <section className={card}>
        <h2 className="mb-3 text-[20px] font-bold">Today&apos;s birthdays</h2>
        {todays.length ? (
          <ul className="space-y-4">
            {todays.map((p) => (
              <li key={p.user.id} className="flex gap-3">
                <Link href={`/${p.user.username}`}>
                  <Avatar user={p.user} size={60} />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/${p.user.username}`} className="text-[17px] font-semibold hover:underline">
                    {p.user.name}
                  </Link>
                  <p className="text-[13px] text-muted">{today.getFullYear() - Number(p.birthday.slice(0, 4))} years old</p>
                  <BirthdayWish friendId={p.user.id} firstName={p.user.firstName} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-center gap-3 text-[15px] text-muted">
            <BirthdayColor />
            None of your friends have birthdays today.
          </div>
        )}
      </section>
      {upcoming.length > 0 && (
        <section className={card}>
          <h2 className="mb-3 text-[20px] font-bold">Upcoming birthdays</h2>
          <ul className="space-y-3">
            {upcoming.map((p) => (
              <li key={p.user.id} className="flex items-center gap-3">
                <Avatar user={p.user} size={48} />
                <div>
                  <Link href={`/${p.user.username}`} className="text-[15px] font-semibold hover:underline">
                    {p.user.name}
                  </Link>
                  <p className="text-[13px] text-muted">
                    {p.date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · Turning{" "}
                    {p.date.getFullYear() - Number(p.birthday.slice(0, 4))}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {[...months].map(([month, list]) => (
        <section key={month} className={card}>
          <h2 className="mb-1 text-[20px] font-bold">{month}</h2>
          <p className="mb-3 text-[15px] text-muted">
            {list.map((p) => p.user.name).slice(0, 2).join(" and ")}
            {list.length > 2 ? ` and ${list.length - 2} other${list.length - 2 === 1 ? "" : "s"}` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {list.map((p) => (
              <Link key={p.user.id} href={`/${p.user.username}`} title={`${p.user.name} · ${p.date.toLocaleDateString("en-US", { month: "long", day: "numeric" })}`}>
                <Avatar user={p.user} size={56} />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function BirthdaysPage() {
  return (
    <main className="mx-auto max-w-[680px] px-2 py-4">
      <h1 className="mb-4 px-2 text-[24px] font-bold">Birthdays</h1>
      <Suspense fallback={<section className={`${card} h-48`} />}>
        <Birthdays />
      </Suspense>
    </main>
  );
}
