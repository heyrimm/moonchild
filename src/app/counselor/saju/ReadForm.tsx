"use client";

import { useActionState } from "react";
import { readSaju, type ReadState } from "./actions";

const initialState: ReadState = { status: "idle" };

export function ReadForm() {
  const [state, formAction, pending] = useActionState(readSaju, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <textarea
        name="situation"
        rows={3}
        placeholder="상황을 몇 줄 적어도 좋고, 안 적어도 돼 (선택)"
        className="resize-none rounded-lg border border-moon-grey/30 bg-paper-dim px-4 py-3 text-sm text-text-soft placeholder:text-moon-grey focus:border-lamplight focus:outline-none"
      />

      {state.status === "error" && (
        <p className="text-sm text-ember">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-lg bg-lamplight px-5 py-2.5 text-sm font-medium text-ink-night disabled:opacity-60"
      >
        {pending ? "달이 대답하는 중…" : "오늘의 사주 해석 보기"}
      </button>
    </form>
  );
}
