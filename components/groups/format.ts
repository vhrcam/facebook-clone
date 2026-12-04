export const memberCount = (n: number) => `${n.toLocaleString("en-US")} member${n === 1 ? "" : "s"}`;

export function activity(perWeek: number) {
  if (perWeek >= 70) return "10+ posts a day";
  if (perWeek >= 7) {
    const day = Math.round(perWeek / 7);
    return `${day} post${day === 1 ? "" : "s"} a day`;
  }
  if (perWeek > 0) return `${perWeek} post${perWeek === 1 ? "" : "s"} a week`;
  return null;
}

export const privacyName = (privacy: string) => (privacy === "private" ? "Private group" : "Public group");

export function friendsLine(friends: { name: string }[], count: number) {
  if (!count || !friends.length) return null;
  if (count === 1) return `${friends[0].name} is a member`;
  if (count === 2 && friends[1]) return `${friends[0].name} and ${friends[1].name} are members`;
  return `${friends[0].name} and ${count - 1} friends are members`;
}
