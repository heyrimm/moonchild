import Link from "next/link";
import { requireBreakup } from "@/lib/auth";
import { BOARDS } from "@/lib/boards";
import { daysSince } from "@/lib/moon";
import { TopBar } from "@/components/TopBar";
import { SafetyFooter } from "@/components/SafetyFooter";

export default async function CommunityPage() {
  const { breakup } = await requireBreakup();
  const dDay = daysSince(breakup.breakup_date);

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar dDay={dDay} />

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-10">
        <Link href="/" className="text-xs text-moon-grey hover:text-text-soft">
          ← 처음으로
        </Link>

        <h1 className="mt-3 mb-1 font-headline text-2xl text-text-soft">
          커뮤니티
        </h1>
        <p className="mb-8 text-sm text-moon-grey">
          같은 단계에 있는 사람들끼리만 모이는 방.
        </p>

        <ul className="flex flex-col gap-2">
          {BOARDS.map((board) => (
            <li key={board.slug}>
              <Link
                href={`/board/${board.slug}`}
                className="flex items-center gap-4 rounded-lg bg-paper-dim px-5 py-4 transition hover:bg-paper-dim/70"
              >
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={board.moonImage}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ transform: "scale(1.18)" }}
                  />
                </span>
                <span className="font-headline text-base text-text-soft">
                  {board.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>

      <SafetyFooter />
    </div>
  );
}
