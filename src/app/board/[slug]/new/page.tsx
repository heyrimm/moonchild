import Link from "next/link";
import { notFound } from "next/navigation";
import { requireBreakup } from "@/lib/auth";
import { BOARD_MAP } from "@/lib/boards";
import { daysSince } from "@/lib/moon";
import type { BoardSlug } from "@/lib/supabase/types";
import { TopBar } from "@/components/TopBar";
import { NewPostForm } from "./NewPostForm";

export default async function NewPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const board = BOARD_MAP[slug as BoardSlug];
  if (!board) notFound();

  const { breakup } = await requireBreakup();
  const dDay = daysSince(breakup.breakup_date);

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar dDay={dDay} />

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-10">
        <Link
          href={`/board/${board.slug}`}
          className="text-xs text-moon-grey hover:text-text-soft"
        >
          ← {board.name}
        </Link>

        <h1 className="mt-3 mb-1 font-headline text-xl text-text-soft">
          {board.name}
        </h1>
        <p className="mb-6 text-xs text-lamplight/90">{board.rule}</p>

        <NewPostForm board={board} />
      </main>
    </div>
  );
}
