import Link from "next/link";
import { requireBreakup } from "@/lib/auth";
import { daysSince } from "@/lib/moon";
import { copy } from "@/lib/copy";
import { TopBar } from "@/components/TopBar";

export default async function CounselorHubPage() {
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
          달빛 상담소
        </h1>
        <p className="mb-8 text-sm text-moon-grey">{copy.counselor.entry}</p>

        <ul className="flex flex-col gap-2">
          <li>
            <Link
              href="/counselor/tarot"
              className="block rounded-lg bg-paper-dim px-5 py-4 transition hover:bg-paper-dim/70"
            >
              <span className="block font-headline text-base text-text-soft">
                오늘의 달 타로
              </span>
              <span className="mt-0.5 block text-sm text-moon-grey">
                하루 한 장. 지금 궁금한 걸 물어봐.
              </span>
            </Link>
          </li>
          <li>
            <Link
              href="/counselor/saju"
              className="block rounded-lg bg-paper-dim px-5 py-4 transition hover:bg-paper-dim/70"
            >
              <span className="block font-headline text-base text-text-soft">
                이별 사주
              </span>
              <span className="mt-0.5 block text-sm text-moon-grey">
                생년월일로 지금 이 시기의 뜻을 읽어.
              </span>
            </Link>
          </li>
        </ul>
      </main>
    </div>
  );
}
