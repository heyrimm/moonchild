"use client";

import { useActionState } from "react";
import { addComment, type CommentState } from "./actions";

const initialState: CommentState = { status: "idle" };

export function CommentForm({ postId }: { postId: string }) {
  const action = addComment.bind(null, postId);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <textarea
        name="content"
        required
        rows={3}
        placeholder="댓글 달기"
        className="resize-none rounded-lg border border-moon-grey/30 bg-paper-dim px-4 py-3 text-sm text-text-soft placeholder:text-moon-grey focus:border-lamplight focus:outline-none"
      />
      {state.status === "error" && (
        <p className="text-xs text-ember">{state.message}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-lg bg-lamplight px-4 py-2 text-xs font-medium text-ink-night disabled:opacity-60"
      >
        {pending ? "올리는 중…" : "댓글 달기"}
      </button>
    </form>
  );
}
