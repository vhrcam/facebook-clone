export const STICKER_PACKS = [
  { key: "smileys", label: "Smileys", stickers: ["😀", "😂", "🥰", "😍", "😎", "🤔", "😴", "😭", "😡", "🤯", "🥳", "😇"] },
  { key: "animals", label: "Animals", stickers: ["🐶", "🐱", "🦊", "🐼", "🐨", "🐸", "🐵", "🦄", "🐙", "🐧", "🐢", "🦋"] },
  { key: "love", label: "Love", stickers: ["❤️", "💕", "👍", "👏", "🙌", "🤝", "🙏", "✌️", "👋", "💪", "🔥", "✨"] },
  { key: "food", label: "Food", stickers: ["🍕", "🍔", "🌮", "🍩", "🍪", "☕", "🍿", "🍉", "🍓", "🥑", "🍦", "🎂"] },
];

export function stickerOf(id: unknown) {
  if (typeof id !== "string") return null;
  const [pack, n] = id.split("-");
  return STICKER_PACKS.find((p) => p.key === pack)?.stickers[Number(n)] ?? null;
}
