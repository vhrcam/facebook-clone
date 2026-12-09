import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { NameLink } from "@/components/NameLink";
import { liveNow } from "@/lib/livevideo";
import { currentUser } from "@/lib/session";
import { LivePlayer } from "./LivePlayer";
import { LiveIcon } from "./Pills";

export async function LiveNow() {
  const me = await currentUser();
  const lives = await liveNow(me.id);
  if (!lives.length) {
    return (
      <section className="rounded-lg bg-card p-8 text-center shadow-card">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-btn text-muted">
          <LiveIcon width={28} height={28} />
        </span>
        <p className="mt-3 text-[20px] font-bold">No one is live right now</p>
        <p className="mt-1 text-[15px] text-muted">When your friends go live, their videos will show up here.</p>
      </section>
    );
  }
  return (
    <div className="space-y-4">
      {lives.map((l) => (
        <article key={l.id} className="overflow-hidden rounded-lg bg-card shadow-card">
          <header className="flex items-center gap-2 px-4 pb-3 pt-3">
            <Avatar user={l.author} size={40} />
            <p className="min-w-0 text-[15px]">
              <NameLink user={l.author} className="font-semibold" /> is live now.
            </p>
          </header>
          {l.text && <p className="whitespace-pre-line px-4 pb-3 text-[15px]">{l.text}</p>}
          <LivePlayer live={l} />
          <Link
            href={`/${l.author.username}/posts/${l.postId}`}
            className="m-2 flex h-9 items-center justify-center rounded-md text-[15px] font-semibold text-muted hover:bg-hover"
          >
            Comment
          </Link>
        </article>
      ))}
    </div>
  );
}
