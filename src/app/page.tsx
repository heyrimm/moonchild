import Link from "next/link";
import { requireBreakup } from "@/lib/auth";
import { daysSince, formatDDay } from "@/lib/moon";
import { copy } from "@/lib/copy";
import { TopBar } from "@/components/TopBar";
import { MoonDisc } from "@/components/MoonDisc";
import { SafetyFooter } from "@/components/SafetyFooter";

export default async function HomePage() {
  const { breakup } = await requireBreakup();
  const dDay = daysSince(breakup.breakup_date);
  const expectedDays = breakup.expected_recovery_days;
  const pastExpected = expectedDays != null && dDay > expectedDays;

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar dDay={dDay} />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-10">
        <div className="flex flex-col items-center py-6 text-center">
          <MoonDisc dDay={dDay} size={220} expectedDays={expectedDays} />
          <h1 className="mt-6 font-headline text-[15vw] leading-[0.95] text-text-soft sm:text-[72px]">
            {copy.home.hero}
          </h1>
          <p className="mt-2 text-sm text-moon-grey">{formatDDay(dDay)}</p>
          {pastExpected && (
            <p className="mt-1 text-xs text-moon-grey">{copy.home.overrun}</p>
          )}
        </div>

        <ul className="mt-8 flex flex-col gap-3">
          <li>
            <Link
              href="/chat"
              className="block rounded-lg bg-paper-dim/60 px-5 py-5 backdrop-blur-sm transition hover:bg-paper-dim"
            >
              <span className="block font-headline text-lg text-text-soft">
                대화
              </span>
              <span className="mt-1 block text-sm text-moon-grey">
                지금 상황을 그냥 이야기해. 달이 들을게.
              </span>
            </Link>
          </li>
          <li>
            <Link
              href="/community"
              className="block rounded-lg bg-paper-dim/60 px-5 py-5 backdrop-blur-sm transition hover:bg-paper-dim"
            >
              <span className="block font-headline text-lg text-text-soft">
                커뮤니티
              </span>
              <span className="mt-1 block text-sm text-moon-grey">
                같은 단계에 있는 사람들끼리 모이는 방.
              </span>
            </Link>
          </li>
          <li>
            <Link
              href="/counselor"
              className="block rounded-lg bg-paper-dim/60 px-5 py-5 backdrop-blur-sm transition hover:bg-paper-dim"
            >
              <span className="block font-headline text-lg text-text-soft">
                사주·타로
              </span>
              <span className="mt-1 block text-sm text-moon-grey">
                {copy.counselor.entry}
              </span>
            </Link>
          </li>
        </ul>
      </main>

      <SafetyFooter />
    </div>
  );
}
