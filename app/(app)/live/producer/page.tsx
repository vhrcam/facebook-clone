import type { Metadata } from "next";
import { Suspense } from "react";
import { Producer } from "@/components/livevideo/Producer";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Live Producer" };

async function Studio() {
  const me = await currentUser();
  return <Producer me={{ name: me.name, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }} />;
}

export default function LiveProducer() {
  return (
    <Suspense fallback={<div className="min-h-page" />}>
      <Studio />
    </Suspense>
  );
}
