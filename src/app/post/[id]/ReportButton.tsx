"use client";

import { useState, useTransition } from "react";
import { reportComment, reportPost } from "./actions";

export function ReportButton({
  target,
}: {
  target: { postId: string } | { commentId: string };
}) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  if (done) {
    return <span className="text-xs text-moon-grey">신고했어요</span>;
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs text-moon-grey hover:text-ember"
      >
        신고
      </button>
    );
  }

  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const reason = String(
          new FormData(e.currentTarget).get("reason") ?? "",
        ).trim();
        if (!reason) return;
        startTransition(async () => {
          if ("postId" in target) {
            await reportPost(target.postId, reason);
          } else {
            await reportComment(target.commentId, reason);
          }
          setDone(true);
        });
      }}
    >
      <input
        name="reason"
        required
        placeholder="신고 사유"
        className="rounded border border-moon-grey/30 bg-paper-dim px-2 py-1 text-xs text-text-soft placeholder:text-moon-grey focus:border-lamplight focus:outline-none"
      />
      <button
        type="submit"
        disabled={pending}
        className="text-xs text-ember disabled:opacity-60"
      >
        제출
      </button>
    </form>
  );
}
