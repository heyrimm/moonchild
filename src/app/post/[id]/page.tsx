import Link from "next/link";
import { notFound } from "next/navigation";
import { requireBreakup } from "@/lib/auth";
import { BOARD_MAP } from "@/lib/boards";
import { daysSince, formatDDay } from "@/lib/moon";
import { copy } from "@/lib/copy";
import { TopBar } from "@/components/TopBar";
import { SafetyFooter } from "@/components/SafetyFooter";
import { CommentForm } from "./CommentForm";
import { ReactionButton } from "./ReactionButton";
import { ReportButton } from "./ReportButton";

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, breakup } = await requireBreakup();
  const dDay = daysSince(breakup.breakup_date);

  const { data: post } = await supabase
    .from("posts")
    .select("id, board, title, content, d_day, created_at, is_blinded")
    .eq("id", id)
    .maybeSingle();

  if (!post) notFound();

  const board = BOARD_MAP[post.board];

  const [{ data: comments }, { data: reactionCount }, { data: reacted }] =
    await Promise.all([
      supabase
        .from("comments")
        .select("id, anon_name, content, created_at, is_blinded")
        .eq("post_id", post.id)
        .order("created_at", { ascending: true }),
      supabase.rpc("reaction_count", { target_post: post.id }),
      supabase.rpc("has_reacted", { target_post: post.id }),
    ]);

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

        <article className="mt-3 rounded-xl bg-paper-dim px-5 py-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs text-moon-grey">글쓴이</span>
            <span className="text-xs text-moon-grey">
              {formatDDay(post.d_day)}
            </span>
          </div>
          {post.is_blinded ? (
            <p className="text-sm leading-relaxed text-moon-grey">
              {copy.safety.blockedContent}
            </p>
          ) : (
            <>
              {post.title && (
                <h1 className="mb-2 font-headline text-lg text-text-soft">
                  {post.title}
                </h1>
              )}
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-soft">
                {post.content}
              </p>
            </>
          )}

          <div className="mt-4 flex items-center justify-between">
            <ReactionButton
              postId={post.id}
              count={reactionCount ?? 0}
              reacted={Boolean(reacted)}
            />
            <ReportButton target={{ postId: post.id }} />
          </div>
        </article>

        <section className="mt-6">
          {board.commentsEnabled ? (
            <>
              <h2 className="mb-3 text-sm text-moon-grey">
                댓글 {comments?.length ?? 0}
              </h2>
              <ul className="mb-6 flex flex-col gap-3">
                {comments?.map((comment) => (
                  <li
                    key={comment.id}
                    className="rounded-lg bg-paper-dim/60 px-4 py-3"
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-xs font-medium text-lamplight/90">
                        {comment.anon_name}
                      </span>
                      <ReportButton target={{ commentId: comment.id }} />
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-text-soft">
                      {comment.is_blinded
                        ? copy.safety.blockedContent
                        : comment.content}
                    </p>
                  </li>
                ))}
              </ul>
              <CommentForm postId={post.id} />
            </>
          ) : (
            <p className="rounded-lg bg-paper-dim/60 px-4 py-3 text-xs text-moon-grey">
              이 방은 댓글 없이 공감만 남길 수 있어요.
            </p>
          )}
        </section>
      </main>

      <SafetyFooter />
    </div>
  );
}
