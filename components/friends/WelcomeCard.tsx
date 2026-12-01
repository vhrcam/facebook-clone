import Link from "next/link";
import { CameraIcon, CheckIcon, FriendsIcon, PencilIcon } from "@/components/icons";
import { BRAND } from "@/lib/brand";
import { friendCount } from "@/lib/friends";
import { currentUser } from "@/lib/session";
import { getProfile } from "@/lib/users";

export async function WelcomeCard() {
  const user = await currentUser();
  const [friends, profile] = await Promise.all([friendCount(user.id), getProfile(user.username)]);
  const steps = [
    { done: Boolean(user.avatar), title: "Add a profile picture", text: "Help your friends recognize you.", href: `/${user.username}`, action: "Add picture", icon: <CameraIcon width={20} height={20} /> },
    { done: friends > 0, title: "Find friends", text: "See posts, photos and updates from people you know.", href: "/friends/suggestions", action: "Find friends", icon: <FriendsIcon filled width={20} height={20} /> },
    { done: Boolean(profile?.bio || profile?.city || profile?.work), title: "Add details to your profile", text: "Share your city, work or a short bio.", href: `/${user.username}`, action: "Add details", icon: <PencilIcon width={18} height={18} /> },
  ];
  const done = steps.filter((s) => s.done).length;
  if (done === steps.length) return null;
  return (
    <section className="mb-4 rounded-lg bg-card p-4 shadow-card">
      <h2 className="text-[20px] font-bold">
        Welcome to {BRAND}, {user.firstName}
      </h2>
      <p className="text-[15px] text-muted">
        Get started by finishing these steps. {done} of {steps.length} done.
      </p>
      <div className="my-3 h-1.5 overflow-hidden rounded-full bg-btn">
        <div className="h-full rounded-full bg-blue" style={{ width: `${(done / steps.length) * 100}%` }} />
      </div>
      <ul className="divide-y divide-line">
        {steps.map((s) => (
          <li key={s.title} className="flex items-center gap-3 py-3">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${s.done ? "bg-green text-white" : "bg-blue-soft text-link"}`}>
              {s.done ? <CheckIcon width={20} height={20} /> : s.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block text-[15px] font-semibold ${s.done ? "text-muted line-through" : ""}`}>{s.title}</span>
              <span className="block text-[13px] text-muted">{s.text}</span>
            </span>
            {!s.done && (
              <Link href={s.href} className="flex h-9 shrink-0 items-center rounded-md bg-blue-soft px-3 text-[15px] font-semibold text-link hover:brightness-95">
                {s.action}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
