import type { Metadata } from "next";
import { Suspense } from "react";
import { CreateListing } from "@/components/marketplace/CreateListing";
import { cityOf } from "@/lib/marketplace";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Create listing | Marketplace" };

async function Form() {
  const me = await currentUser();
  return <CreateListing me={{ name: me.name, username: me.username, avatar: me.avatar }} city={await cityOf(me.id)} />;
}

export default function CreateItem() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100vh-56px)] w-[360px] bg-card" />}>
      <Form />
    </Suspense>
  );
}
