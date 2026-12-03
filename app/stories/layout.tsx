import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LiveProvider } from "@/components/live/LiveProvider";
import { ChatDock } from "@/components/messenger/ChatDock";

export const metadata: Metadata = { title: "Stories" };

export default function StoriesLayout({ children }: { children: ReactNode }) {
  return (
    <LiveProvider>
      {children}
      <ChatDock chats={false} />
    </LiveProvider>
  );
}
