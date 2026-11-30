export const BACKGROUNDS = [
  { key: "purple", bg: "#c600ff", color: "#ffffff" },
  { key: "red", bg: "#e2013b", color: "#ffffff" },
  { key: "black", bg: "#141414", color: "#ffffff" },
  { key: "ocean", bg: "linear-gradient(135deg, #0866ff 0%, #00c6ff 100%)", color: "#ffffff" },
  { key: "sunset", bg: "linear-gradient(135deg, #ff5e3a 0%, #ffbd3a 100%)", color: "#ffffff" },
  { key: "mint", bg: "linear-gradient(135deg, #00a884 0%, #6fe0b8 100%)", color: "#ffffff" },
  { key: "night", bg: "linear-gradient(160deg, #1b2a49 0%, #3a5a98 100%)", color: "#ffffff" },
  { key: "peach", bg: "#ffd9cc", color: "#050505" },
  { key: "sky", bg: "#d6ecff", color: "#050505" },
  { key: "lemon", bg: "#fff1a8", color: "#050505" },
] as const;

export type Background = (typeof BACKGROUNDS)[number];

export const backgroundOf = (key: string | null | undefined) => BACKGROUNDS.find((b) => b.key === key) ?? null;

export const BACKGROUND_MAX = 130;
