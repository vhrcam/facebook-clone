import Link from "next/link";
import { incomingRequests, suggestions } from "@/lib/friends";
import { currentUser } from "@/lib/session";
import { cardGrid, RequestCard, SuggestionCard } from "./FriendCards";

function Heading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-[20px] font-bold">{title}</h2>
      {href && (
        <Link href={href} className="rounded-md px-2 py-1 text-[17px] text-link hover:bg-hover">
          See all
        </Link>
      )}
    </div>
  );
}

const Empty = ({ text }: { text: string }) => <p className="py-6 text-[17px] text-muted">{text}</p>;

export async function RequestsSection({ limit, more }: { limit?: number; more?: boolean }) {
  const user = await currentUser();
  const requests = await incomingRequests(user.id, limit ?? 100);
  return (
    <section>
      <Heading title="Friend Requests" href={more ? "/friends/requests" : undefined} />
      {requests.length ? (
        <div className={cardGrid}>
          {requests.map((r) => (
            <RequestCard key={r.user.id} user={r.user} mutual={r.mutual} />
          ))}
        </div>
      ) : (
        <Empty text="When you have friend requests or suggestions, you'll see them here." />
      )}
    </section>
  );
}

export async function SuggestionsSection({ limit, more }: { limit?: number; more?: boolean }) {
  const user = await currentUser();
  const people = await suggestions(user.id, limit ?? 40);
  return (
    <section>
      <Heading title="People you may know" href={more ? "/friends/suggestions" : undefined} />
      {people.length ? (
        <div className={cardGrid}>
          {people.map((p) => (
            <SuggestionCard key={p.user.id} user={p.user} mutual={p.mutual} />
          ))}
        </div>
      ) : (
        <Empty text="No suggestions right now." />
      )}
    </section>
  );
}

export function GridSkeleton() {
  return (
    <div className={cardGrid}>
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="h-[340px] rounded-lg bg-card shadow-card" />
      ))}
    </div>
  );
}
