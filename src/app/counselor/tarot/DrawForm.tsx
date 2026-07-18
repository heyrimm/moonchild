"use client";

import { useActionState } from "react";
import { TAROT_CATEGORIES } from "@/lib/tarot/cards";
import { copy } from "@/lib/copy";
import { drawCard, type DrawState } from "./actions";

const initialState: DrawState = { status: "idle" };

export function DrawForm() {
  const [state, formAction, pending] = useActionState(drawCard, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-moon-grey">뭐가 궁금해?</p>
        <div className="flex flex-wrap gap-2">
          {TAROT_CATEGORIES.map((c) => (
            <label
              key={c.key}
              className="cursor-pointer rounded-lg border border-moon-grey/30 bg-paper-dim px-3 py-2 text-sm text-text-soft has-[:checked]:border-lamplight has-[:checked]:text-lamplight"
            >
              <input
                type="radio"
                name="category"
                value={c.key}
                required
                className="sr-only"
              />
              {c.label}
            </label>
          ))}
        </div>
      </div>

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
        {pending ? "달이 대답하는 중…" : copy.counselor.drawButton}
      </button>
    </form>
  );
}
