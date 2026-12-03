import type { ReactionType } from "@/components/feed/reactions";

export const STORY_EMOJI: Record<ReactionType, string> = { like: "👍", love: "❤️", care: "🥰", haha: "😆", wow: "😮", sad: "😢", angry: "😡" };

export const isStoryReaction = (text: string | null) => !!text && Object.values(STORY_EMOJI).includes(text);
