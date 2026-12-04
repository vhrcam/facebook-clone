export const SECTIONS: [slug: string, label: string][] = [
  ["map", "Check-ins"],
  ["sports", "Sports"],
  ["music", "Music"],
  ["movies", "Movies"],
  ["tv", "TV shows"],
  ["books", "Books"],
  ["games", "Apps and games"],
  ["likes", "Likes"],
  ["events", "Events"],
  ["reviews", "Reviews given"],
  ["groups", "Groups"],
];

export const EMPTY_SECTIONS: Record<string, string> = {
  map: "check-ins",
  sports: "sports",
  music: "music",
  movies: "movies",
  tv: "TV shows",
  books: "books",
  games: "apps or games",
  likes: "likes",
  reviews: "reviews",
  reels: "reels",
};

export function EmptySection({ title, what }: { title: string; what: string }) {
  return (
    <section className="rounded-lg bg-card p-4 shadow-card">
      <h2 className="text-[20px] font-bold">{title}</h2>
      <p className="py-10 text-center text-[17px] font-semibold text-muted">No {what} to show</p>
    </section>
  );
}
