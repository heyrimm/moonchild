import Link from "next/link";
import { requireBreakup } from "@/lib/auth";
import { daysSince, formatDDay } from "@/lib/moon";
import { copy } from "@/lib/copy";
import { IS_DEV } from "@/lib/dev";
import { devResetOnboarding } from "@/lib/dev-actions";
import { TopBar } from "@/components/TopBar";
import { MoonDisc } from "@/components/MoonDisc";
import { RecoveryForm } from "./RecoveryForm";

export default async function SettingsPage() {
  const { breakup } = await requireBreakup();
  const dDay = daysSince(breakup.breakup_date);
  const expectedDays = breakup.expected_recovery_days;

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar dDay={dDay} />

      <main className="mx-auto w-full max-w-sm flex-1 px-6 py-10">
        <Link href="/" className="text-xs text-moon-grey hover:text-text-soft">
          ← 처음으로
        </Link>

        <div className="mt-6 flex flex-col items-center text-center">
          <MoonDisc dDay={dDay} size={140} expectedDays={expectedDays} />
          <p className="mt-3 text-sm text-moon-grey">{formatDDay(dDay)}</p>
        </div>

        <h1 className="mt-8 mb-1 font-headline text-xl text-text-soft">
          {copy.settings.hero}
        </h1>
        <p className="mb-6 text-sm text-moon-grey">{copy.settings.intro}</p>

        <RecoveryForm current={expectedDays} />

        {IS_DEV && (
          <form
            action={devResetOnboarding}
            className="mt-10 border-t border-moon-grey/15 pt-6"
          >
            <button
              type="submit"
              className="rounded-lg border border-dashed border-moon-grey/40 px-4 py-2.5 text-xs text-moon-grey transition hover:text-ember"
            >
              [dev] 이별 정보 리셋하고 온보딩 다시
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
