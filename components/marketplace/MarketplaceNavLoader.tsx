import { cityOf } from "@/lib/marketplace";
import { currentUser } from "@/lib/session";
import { MarketplaceNav } from "./MarketplaceNav";

export async function MarketplaceNavLoader() {
  const me = await currentUser();
  return <MarketplaceNav city={await cityOf(me.id)} />;
}
