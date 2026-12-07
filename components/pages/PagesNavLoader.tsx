import { ownedPages } from "@/lib/pages";
import { currentUser } from "@/lib/session";
import { PagesNav } from "./PagesNav";

export async function PagesNavLoader() {
  const me = await currentUser();
  const owned = await ownedPages(me.id);
  return <PagesNav owned={owned.map(({ id, slug, name, avatar }) => ({ id, slug, name, avatar }))} />;
}
