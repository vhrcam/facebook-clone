import type { Metadata } from "next";
import { Suspense } from "react";
import { CreateEvent } from "@/components/events/CreateEvent";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Create event" };

async function Form() {
  const me = await currentUser();
  return <CreateEvent me={{ name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar }} />;
}

export default function CreateEventPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100vh-56px)] w-[360px] bg-card" />}>
      <Form />
    </Suspense>
  );
}
