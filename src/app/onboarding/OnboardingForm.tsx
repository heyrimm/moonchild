"use client";

import { useActionState } from "react";
import { copy } from "@/lib/copy";
import { registerBreakupDate, type OnboardingState } from "./actions";

const initialState: OnboardingState = { status: "idle" };

export function OnboardingForm() {
  const [state, formAction, pending] = useActionState(
    registerBreakupDate,
    initialState,
  );
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label className="text-sm text-moon-grey" htmlFor="breakup_date">
          {copy.onboarding.breakupDateLabel}
        </label>
        <input
          id="breakup_date"
          type="date"
          name="breakup_date"
          max={today}
          required
          className="rounded-lg border border-moon-grey/30 bg-paper-dim px-4 py-3 text-text-soft focus:border-lamplight focus:outline-none"
        />
        <p className="text-xs text-moon-grey">
          {copy.onboarding.breakupDateUnsure}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label
          className="text-sm text-moon-grey"
          htmlFor="expected_recovery_days"
        >
          {copy.onboarding.recoveryLabel}
        </label>
        <div className="flex items-center gap-2">
          <input
            id="expected_recovery_days"
            type="number"
            name="expected_recovery_days"
            min={1}
            inputMode="numeric"
            placeholder="예: 100"
            className="w-32 rounded-lg border border-moon-grey/30 bg-paper-dim px-4 py-3 text-text-soft placeholder:text-moon-grey focus:border-lamplight focus:outline-none"
          />
          <span className="text-sm text-moon-grey">일</span>
        </div>
        <p className="text-xs text-moon-grey">
          {copy.onboarding.recoverySub} {copy.onboarding.recoveryUnsure}
        </p>
      </div>

      {state.status === "error" && (
        <p className="text-sm text-ember">{state.message}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-lamplight px-4 py-3 font-medium text-ink-night transition disabled:opacity-60"
      >
        {pending ? "저장하는 중…" : copy.onboarding.submit}
      </button>
    </form>
  );
}
