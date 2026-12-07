import type { ReactNode } from "react";
import { CallLayer } from "@/components/calls/CallLayer";
import { LiveProvider } from "@/components/live/LiveProvider";
import { ChatDock } from "@/components/messenger/ChatDock";
import { TopBar } from "@/components/shell/TopBar";

export default function AppLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <LiveProvider>
      <TopBar />
      <div className="pt-[92px] md:pt-14">{children}</div>
      {modal}
      <ChatDock />
      <CallLayer />
    </LiveProvider>
  );
}
