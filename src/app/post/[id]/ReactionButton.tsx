"use client";

import { useTransition } from "react";
import { toggleReaction } from "./actions";

export function ReactionButton({
  postId,
  count,
  reacted,
}: {
  postId: string;
  count: number;
  reacted: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => toggleReaction(postId, reacted))}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition disabled:opacity-60 ${
        reacted
          ? "bg-ember/25 text-ember"
          : "bg-paper-dim text-moon-grey hover:text-text-soft"
      }`}
    >
      <span aria-hidden>♥</span>
      <span>{count}</span>
    </button>
  );
}
