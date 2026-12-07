"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { BackIcon } from "@/components/feed/icons";
import type { Person } from "@/lib/messages";
import { startChat } from "./actions";
import { ChatComposer } from "./ChatComposer";
import { PeopleResults, ToField, usePeople } from "./PickPeople";
import { draftForm, type Draft } from "./useConversation";

export function NewConversation() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<Person[]>([]);
  const people = usePeople(q);
  const busy = useRef(false);

  const send = async (d: Draft) => {
    if (!picked.length || busy.current) return;
    busy.current = true;
    const started = await startChat(
      picked.map((p) => p.id),
      draftForm(d),
    ).catch(() => null);
    busy.current = false;
    if (started) router.push(`/messages/t/${started.threadId}`);
  };

  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-card md:rounded-lg md:shadow-card">
      <div className="flex h-16 shrink-0 items-center gap-1 px-2 text-[17px] font-semibold shadow-[0_1px_2px_var(--shadow)] md:px-4">
        <Link href="/messages" aria-label="Back to chats" className="grid h-9 w-9 place-items-center rounded-full text-purple hover:bg-hover md:hidden">
          <BackIcon />
        </Link>
        New message
      </div>
      <ToField picked={picked} q={q} onQ={setQ} onRemove={(id) => setPicked((list) => list.filter((p) => p.id !== id))} />
      <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto p-2">
        <PeopleResults
          people={people}
          picked={picked}
          className="max-w-[400px]"
          onPick={(p) => {
            setPicked((list) => [...list, p]);
            setQ("");
          }}
        />
      </div>
      {picked.length > 0 && <ChatComposer onSend={send} onTyping={() => {}} />}
    </section>
  );
}
