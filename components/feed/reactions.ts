export const REACTIONS = [
  { type: "like", label: "Like", color: "#0866ff" },
  { type: "love", label: "Love", color: "#f33e58" },
  { type: "care", label: "Care", color: "#f7b125" },
  { type: "haha", label: "Haha", color: "#f7b125" },
  { type: "wow", label: "Wow", color: "#f7b125" },
  { type: "sad", label: "Sad", color: "#f7b125" },
  { type: "angry", label: "Angry", color: "#e9710f" },
] as const;

export type ReactionType = (typeof REACTIONS)[number]["type"];
export type CommentReaction = ReactionType | "dislike";

export type ReactionSummary<T = ReactionType> = { total: number; top: ReactionType[]; mine: T | null };

export const REACTION_TYPES: string[] = REACTIONS.map((r) => r.type);
export const isReaction = (t: unknown): t is ReactionType => REACTION_TYPES.includes(t as string);
export const reactionOf = (t: ReactionType) => REACTIONS.find((r) => r.type === t)!;
export const reactionIcon = (t: ReactionType) => `/reactions/${t}.svg`;
