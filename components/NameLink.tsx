import Link from "next/link";

export function NameLink({ user, className }: { user: { name: string; username: string }; className?: string }) {
  return (
    <Link href={`/${user.username}`} className={`font-semibold text-text hover:underline ${className ?? ""}`}>
      {user.name}
    </Link>
  );
}
