"use client";

import { useActionState } from "react";
import { registerBreakupDate, type OnboardingState } from "./actions";

const initialState: OnboardingState = { status: "idle" };

export function OnboardingForm() {
  const [state, formAction, pending] = useActionState(
    registerBreakupDate,
    initialState,
  );
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label className="text-sm text-moon-grey" htmlFor="breakup_date">
        이별한 날짜
      </label>
      <input
        id="breakup_date"
        type="date"
        name="breakup_date"
        max={today}
        required
        className="rounded-lg border border-moon-grey/30 bg-paper-dim px-4 py-3 text-text-soft focus:border-lamplight focus:outline-none"
      />
      {state.status === "error" && (
        <p className="text-sm text-ember">{state.message}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-lamplight px-4 py-3 font-medium text-ink-night transition disabled:opacity-60"
      >
        {pending ? "저장하는 중…" : "방에 들어가기"}
      </button>
    </form>
  );
}
