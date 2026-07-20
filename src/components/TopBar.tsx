import Link from "next/link";
import { formatDDay } from "@/lib/moon";
import { signOut } from "@/app/sign-out/actions";

export function TopBar({ dDay }: { dDay: number }) {
  return (
    <header className="flex items-center justify-between border-b border-moon-grey/15 px-6 py-4">
      <Link href="/" className="font-headline text-lg text-text-soft">
        moonchild
      </Link>
      <div className="flex items-center gap-3">
        <span className="text-xs text-moon-grey">{formatDDay(dDay)}</span>
        <Link
          href="/settings"
          className="text-xs text-moon-grey underline decoration-dotted underline-offset-4 hover:text-text-soft"
        >
          설정
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="text-xs text-moon-grey underline decoration-dotted underline-offset-4 hover:text-text-soft"
          >
            로그아웃
          </button>
        </form>
      </div>
    </header>
  );
}
