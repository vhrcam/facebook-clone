import type { Metadata } from "next";
import { Suspense } from "react";
import { AudienceChoice } from "@/components/settings/AudienceChoice";
import { SettingsCard } from "@/components/settings/SettingsCard";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Posts" };

const TEXT = "Who can see your future posts? This is the audience new posts start with. You can still change it on each post.";

async function Choice() {
  const user = await currentUser();
  return <AudienceChoice initial={user.defaultAudience} />;
}

export default function PostsSettings() {
  return (
    <SettingsCard title="Posts" text={TEXT}>
      <Suspense fallback={<div className="h-[216px]" />}>
        <Choice />
      </Suspense>
    </SettingsCard>
  );
}
