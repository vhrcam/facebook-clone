"use client";

import { createContext, use, type ReactNode } from "react";

export type Me = { id: string; name: string; firstName: string; username: string; avatar: string | null; defaultAudience: string };

const MeContext = createContext<Me | null>(null);

export function MeProvider({ me, children }: { me: Me; children: ReactNode }) {
  return (
    <MeContext key={me.id} value={me}>
      {children}
    </MeContext>
  );
}

export function useMe() {
  const me = use(MeContext);
  if (!me) throw new Error("useMe needs a MeProvider");
  return me;
}
