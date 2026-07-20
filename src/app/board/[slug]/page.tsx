import Link from "next/link";
import { notFound } from "next/navigation";
import { requireBreakup } from "@/lib/auth";
import { BOARD_MAP } from "@/lib/boards";
import { daysSince, formatDDay } from "@/lib/moon";
import { copy } from "@/lib/copy";
import type { BoardSlug } from "@/lib/supabase/types";
import { TopBar } from "@/components/TopBar";
import { SafetyFooter } from "@/components/SafetyFooter";
import { StreakWidget } from "./StreakWidget";

export default async function BoardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const board = BOARD_MAP[slug as BoardSlug];
  if (!board) notFound();

  const { supabase, breakup } = await requireBreakup();
  const dDay = daysSince(breakup.breakup_date);

  const { data: posts } = await supabase
    .from("posts")
    .select("id, title, content, d_day, created_at, is_blinded")
    .eq("board", board.slug)
    .order("created_at", { ascending: false });

  let streak: {
    currentStreak: number;
    loggedToday: boolean;
    todayCount: number;
  } | null = null;

  if (board.slug === "contact_urge") {
    const [{ data: streakRow }, { data: todayCount }] = await Promise.all([
      supabase
        .from("contact_streaks")
        .select("current_streak, last_contact_date")
        .maybeSingle(),
      supabase.rpc("today_resist_count"),
    ]);

    const today = new Date().toISOString().slice(0, 10);
    streak = {
      currentStreak: streakRow?.current_streak ?? 0,
      loggedToday: streakRow?.last_contact_date === today,
      todayCount: todayCount ?? 0,
    };
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar dDay={dDay} />

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-10">
        <Link href="/community" className="text-xs text-moon-grey hover:text-text-soft">
          ← 방 목록
        </Link>

        <div className="mt-3 mb-6">
          <h1 className="font-headline text-xl text-text-soft">
            {board.name}
          </h1>
          <p className="mt-1 text-sm text-moon-grey">{board.audience}</p>
          <p className="mt-2 rounded-lg bg-paper-dim px-4 py-2.5 text-xs text-lamplight/90">
            {board.rule}
          </p>
        </div>

        {streak && (
          <StreakWidget
            currentStreak={streak.currentStreak}
            loggedToday={streak.loggedToday}
            todayCount={streak.todayCount}
          />
        )}

        <Link
          href={`/board/${board.slug}/new`}
          className="mb-6 inline-block rounded-lg bg-lamplight px-4 py-2.5 text-sm font-medium text-ink-night"
        >
          글 쓰기
        </Link>

        <ul className="flex flex-col gap-2">
          {posts?.length ? (
            posts.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/post/${post.id}`}
                  className="block rounded-xl bg-paper-dim px-5 py-4 transition hover:bg-paper-dim/70"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-sm text-text-soft">
                      {post.is_blinded
                        ? copy.safety.blockedContent
                        : post.title || post.content.slice(0, 40)}
                    </span>
                    <span className="shrink-0 text-xs text-moon-grey">
                      {formatDDay(post.d_day)}
                    </span>
                  </div>
                </Link>
              </li>
            ))
          ) : (
            <p className="py-10 text-center text-sm text-moon-grey">
              아직 글이 없어요. 네가 첫 글이어도 괜찮아.
            </p>
          )}
        </ul>
      </main>

      <SafetyFooter />
    </div>
  );
}
