import Link from "next/link";
import { connection } from "next/server";
import { Avatar } from "@/components/Avatar";
import { Mutual } from "@/components/friends/Mutual";
import { RequestButtons } from "@/components/friends/RequestButtons";
import { DotsIcon, SearchIcon } from "@/components/icons";
import { NameLink } from "@/components/NameLink";
import { birthdaysToday, friendsOf, incomingRequests } from "@/lib/friends";
import { onlineIds } from "@/lib/live";
import { currentUser } from "@/lib/session";
import { fbAgo } from "@/lib/time";
import type { UserCard } from "@/lib/users";
import { ContactsList } from "./ContactsList";
import { BirthdayColor } from "./SidebarIcons";

const Heading = ({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) => (
  <div className="flex items-center justify-between px-2 pb-2">
    <h3 className="text-[17px] font-semibold text-muted">{children}</h3>
    {action}
  </div>
);

const Divider = () => <div className="mx-2 my-3 border-t border-divider" />;

function BirthdayText({ people }: { people: UserCard[] }) {
  const [first, second] = people;
  if (people.length === 1) return <><NameLink user={first} /> has a birthday today.</>;
  if (people.length === 2) return <><NameLink user={first} /> and <NameLink user={second} /> have birthdays today.</>;
  return <><NameLink user={first} /> and {people.length - 1} others have birthdays today.</>;
}

export async function RightRail() {
  await connection();
  const user = await currentUser();
  const [requests, birthdays, friends] = await Promise.all([incomingRequests(user.id, 1), birthdaysToday(user.id), friendsOf(user.id)]);
  const online = [...onlineIds(friends.map((f) => f.id))];
  const request = requests[0];
  return (
    <div className="thin-scrollbar h-full overflow-y-auto px-2 pb-4 pt-4">
      {request && (
        <>
          <Heading action={<Link href="/friends/requests" className="rounded-md px-2 py-1 text-[15px] text-link hover:bg-hover">See all</Link>}>
            Friend requests
          </Heading>
          <div className="flex gap-3 rounded-lg p-2 hover:bg-hover">
            <Link href={`/${request.user.username}`}>
              <Avatar user={request.user} size={60} />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <NameLink user={request.user} className="truncate" />
                <span className="shrink-0 text-[13px] text-muted">{fbAgo(request.at)}</span>
              </div>
              <Mutual mutual={request.mutual} className="mt-0.5" />
              <RequestButtons fromId={request.user.id} />
            </div>
          </div>
          <Divider />
        </>
      )}
      {birthdays.length > 0 && (
        <>
          <Heading>Birthdays</Heading>
          <div className="flex items-center gap-3 rounded-lg p-2 text-[15px] hover:bg-hover">
            <BirthdayColor />
            <p className="flex-1">
              <BirthdayText people={birthdays} />
            </p>
          </div>
          <Divider />
        </>
      )}
      <Heading
        action={
          <span className="flex gap-1 text-muted">
            <button aria-label="Search by name or group" className="grid h-8 w-8 place-items-center rounded-full hover:bg-hover">
              <SearchIcon width={16} height={16} />
            </button>
            <button aria-label="Options" className="grid h-8 w-8 place-items-center rounded-full hover:bg-hover">
              <DotsIcon width={16} height={16} />
            </button>
          </span>
        }
      >
        Contacts
      </Heading>
      <ContactsList friends={friends} online={online} />
    </div>
  );
}
