import type { ReactNode } from "react";
import { LiveProvider } from "@/components/live/LiveProvider";
import { ChatDock } from "@/components/messenger/ChatDock";

export default function PhotoLayout({ children }: { children: ReactNode }) {
  return (
    <LiveProvider>
      {children}
      <ChatDock chats={false} />
    </LiveProvider>
  );
}
