import Link from "next/link";
import { requireBreakup } from "@/lib/auth";
import { daysSince, formatDDay } from "@/lib/moon";
import { todayKST } from "@/lib/date";
import { calculateSaju } from "@/lib/saju/calculate";
import { copy } from "@/lib/copy";
import { TopBar } from "@/components/TopBar";
import { BirthInfoForm } from "./BirthInfoForm";
import { ReadForm } from "./ReadForm";

export default async function SajuPage() {
  const { supabase, breakup } = await requireBreakup();
  const dDay = daysSince(breakup.breakup_date);

  const { data: birthInfo } = await supabase
    .from("birth_info")
    .select("birth_date, birth_time, calendar_type")
    .maybeSingle();

  const today = todayKST();
  const { data: todayRead } = birthInfo
    ? await supabase
        .from("saju_reads")
        .select(
          "year_pillar, month_pillar, day_pillar, time_pillar, interpretation, d_day",
        )
        .eq("read_date", today)
        .maybeSingle()
    : { data: null };

  const palja = birthInfo
    ? calculateSaju({
        birthDate: birthInfo.birth_date,
        birthTime: birthInfo.birth_time,
        calendarType: birthInfo.calendar_type,
      })
    : null;

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar dDay={dDay} />

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-10">
        <Link
          href="/counselor"
          className="text-xs text-moon-grey hover:text-text-soft"
        >
          ← 달빛 상담소
        </Link>

        <h1 className="mt-3 mb-8 font-headline text-2xl text-text-soft">
          이별 사주
        </h1>

        {!birthInfo ? (
          <BirthInfoForm />
        ) : (
          <div className="flex flex-col gap-6">
            <div className="rounded-lg bg-paper-dim px-5 py-4">
              <p className="mb-2 text-xs text-moon-grey">내 사주팔자</p>
              <p className="text-sm text-text-soft">
                년주 {palja!.year} · 월주 {palja!.month} · 일주 {palja!.day}
                {palja!.time ? ` · 시주 ${palja!.time}` : " · 시주 모름"}
              </p>
            </div>

            {todayRead ? (
              <article className="rounded-lg bg-paper-dim px-5 py-5">
                <p className="mb-3 text-xs text-moon-grey">
                  {formatDDay(todayRead.d_day)}
                </p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-soft">
                  {todayRead.interpretation}
                </p>
                <p className="mt-4 text-xs text-moon-grey">
                  {copy.counselor.resultFooter}
                </p>
                <p className="mt-4 text-xs text-lamplight/80">
                  {copy.counselor.dailyLimitReached}
                </p>
              </article>
            ) : (
              <ReadForm />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
