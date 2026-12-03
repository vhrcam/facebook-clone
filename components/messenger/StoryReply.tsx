import Link from "next/link";
import { backgroundOf } from "@/components/feed/backgrounds";
import { isStoryReaction } from "@/components/stories/emoji";
import type { Message } from "@/lib/messages";

export function StoryReply({ message, mine }: { message: Message; mine: boolean }) {
  const story = message.story!;
  const verb = isStoryReaction(message.text) ? "reacted" : "replied";
  const bg = backgroundOf(story.background) ?? backgroundOf("ocean")!;
  return (
    <div className={`mb-1 flex flex-col gap-1 ${mine ? "items-end" : "items-start"}`}>
      <span className="text-[12px] text-muted">{mine ? `You ${verb} to their story` : `${verb === "reacted" ? "Reacted" : "Replied"} to your story`}</span>
      {story.active ? (
        <Link href={`/stories/${story.authorId}/${story.id}`} aria-label="View story" className="relative block h-[124px] w-[70px] overflow-hidden rounded-[10px] hover:opacity-90">
          {story.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={story.photo} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center p-1.5 text-center text-[9px] font-bold leading-[11px]" style={{ background: bg.bg, color: bg.color }}>
              <span className="line-clamp-6 break-words">{story.text}</span>
            </span>
          )}
        </Link>
      ) : (
        <span className="rounded-[18px] border border-line px-3 py-2 text-[13px] text-muted">Story unavailable</span>
      )}
    </div>
  );
}
