export const followersText = (n: number) => `${n.toLocaleString("en-US")} follower${n === 1 ? "" : "s"}`;

export function friendsFollowText(names: string[], count: number) {
  if (!count) return null;
  if (count === 1) return `${names[0]} follows this`;
  const others = count - 1;
  return `${names[0]} and ${others} other friend${others === 1 ? "" : "s"} follow this`;
}

export const pageHref = (slug: string) => `/p/${slug}`;
