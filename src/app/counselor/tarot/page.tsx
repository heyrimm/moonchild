import Link from "next/link";
import { requireBreakup } from "@/lib/auth";
import { daysSince, formatDDay } from "@/lib/moon";
import { todayKST } from "@/lib/date";
import { copy } from "@/lib/copy";
import { TAROT_CATEGORIES } from "@/lib/tarot/cards";
import { TopBar } from "@/components/TopBar";
import { DrawForm } from "./DrawForm";

export default async function CounselorPage() {
  const { supabase, breakup } = await requireBreakup();
  const dDay = daysSince(breakup.breakup_date);
  const today = todayKST();

  const { data: todayDraw } = await supabase
    .from("tarot_draws")
    .select("card_name, orientation, category, interpretation, d_day")
    .eq("draw_date", today)
    .maybeSingle();

  const categoryLabel = todayDraw
    ? TAROT_CATEGORIES.find((c) => c.key === todayDraw.category)?.label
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

        <h1 className="mt-3 mb-1 font-headline text-2xl text-text-soft">
          오늘의 달 타로
        </h1>
        <p className="mb-8 text-sm text-moon-grey">{copy.counselor.entry}</p>

        {todayDraw ? (
          <article className="rounded-lg bg-paper-dim px-5 py-5">
            <div className="mb-3 flex items-center justify-between text-xs text-moon-grey">
              <span>{categoryLabel}</span>
              <span>{formatDDay(todayDraw.d_day)}</span>
            </div>
            <h2 className="mb-3 font-headline text-lg text-text-soft">
              {todayDraw.card_name}{" "}
              <span className="text-sm text-moon-grey">
                ({todayDraw.orientation === "upright" ? "정방향" : "역방향"})
              </span>
            </h2>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-soft">
              {todayDraw.interpretation}
            </p>
            <p className="mt-4 text-xs text-moon-grey">
              {copy.counselor.resultFooter}
            </p>
            <p className="mt-4 text-xs text-lamplight/80">
              {copy.counselor.dailyLimitReached}
            </p>
          </article>
        ) : (
          <DrawForm />
        )}
      </main>
    </div>
  );
}
