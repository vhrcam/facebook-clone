import { PeopleYouMayKnow } from "@/components/profile/PeopleYouMayKnow";
import { suggestions } from "@/lib/friends";
import { currentUser } from "@/lib/session";

export async function FeedSuggestions() {
  const user = await currentUser();
  const items = await suggestions(user.id, 10);
  return <PeopleYouMayKnow items={items} className="" />;
}
