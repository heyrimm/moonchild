"use client";

import { useActionState } from "react";
import { copy } from "@/lib/copy";
import { updateRecoveryDays, type SettingsState } from "./actions";

const initialState: SettingsState = { status: "idle" };

export function RecoveryForm({ current }: { current: number | null }) {
  const [state, formAction, pending] = useActionState(
    updateRecoveryDays,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label
        className="text-sm text-moon-grey"
        htmlFor="expected_recovery_days"
      >
        {copy.settings.recoveryLabel}
      </label>
      <div className="flex items-center gap-2">
        <input
          id="expected_recovery_days"
          type="number"
          name="expected_recovery_days"
          min={1}
          inputMode="numeric"
          defaultValue={current ?? ""}
          placeholder="예: 100"
          className="w-32 rounded-lg border border-moon-grey/30 bg-paper-dim px-4 py-3 text-text-soft placeholder:text-moon-grey focus:border-lamplight focus:outline-none"
        />
        <span className="text-sm text-moon-grey">일</span>
      </div>
      <p className="text-xs text-moon-grey">{copy.settings.recoverySub}</p>

      {state.status === "saved" && (
        <p className="text-sm text-lamplight">{copy.settings.saved}</p>
      )}
      {state.status === "error" && (
        <p className="text-sm text-ember">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-lg bg-lamplight px-5 py-2.5 text-sm font-medium text-ink-night transition disabled:opacity-60"
      >
        {pending ? "맞추는 중…" : copy.settings.submit}
      </button>
    </form>
  );
}
