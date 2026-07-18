"use client";

import { useActionState, useState } from "react";
import { containsFlaggedKeyword } from "@/lib/flaggedKeywords";
import type { BoardMeta } from "@/lib/boards";
import type { BoardSlug } from "@/lib/supabase/types";
import { createPost, type NewPostState } from "./actions";

const initialState: NewPostState = { status: "idle" };

export function NewPostForm({ board }: { board: BoardMeta }) {
  const action = createPost.bind(null, board.slug as BoardSlug);
  const [state, formAction, pending] = useActionState(action, initialState);
  const [content, setContent] = useState("");

  const showSafetyBanner = containsFlaggedKeyword(content);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input
        type="text"
        name="title"
        placeholder="제목 (선택)"
        className="rounded-lg border border-moon-grey/30 bg-paper-dim px-4 py-3 text-text-soft placeholder:text-moon-grey focus:border-lamplight focus:outline-none"
      />
      <textarea
        name="content"
        required
        rows={8}
        placeholder="아직 글이 없어. 네가 첫 글이어도 괜찮아."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="resize-none rounded-lg border border-moon-grey/30 bg-paper-dim px-4 py-3 text-text-soft placeholder:text-moon-grey focus:border-lamplight focus:outline-none"
      />

      {showSafetyBanner && (
        <p className="rounded-lg bg-ember/15 px-4 py-3 text-xs text-text-soft">
          혼자 감당하기 힘든 마음이라면, 자살예방상담전화{" "}
          <a href="tel:109" className="text-lamplight underline">
            109
          </a>
          (24시간)로 이야기해 볼 수 있어요. 글은 그대로 게시할 수 있어요.
        </p>
      )}

      {state.status === "error" && (
        <p className="text-sm text-ember">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-lg bg-lamplight px-5 py-2.5 text-sm font-medium text-ink-night disabled:opacity-60"
      >
        {pending ? "올리는 중…" : "글 올리기"}
      </button>
    </form>
  );
}
