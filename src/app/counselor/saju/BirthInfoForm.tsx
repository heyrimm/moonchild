"use client";

import { useActionState } from "react";
import { copy } from "@/lib/copy";
import { registerBirthInfo, type BirthInfoState } from "./actions";

const initialState: BirthInfoState = { status: "idle" };

export function BirthInfoForm() {
  const [state, formAction, pending] = useActionState(
    registerBirthInfo,
    initialState,
  );
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm text-moon-grey" htmlFor="birth_date">
          생년월일
        </label>
        <input
          id="birth_date"
          type="date"
          name="birth_date"
          max={today}
          required
          className="rounded-lg border border-moon-grey/30 bg-paper-dim px-4 py-3 text-text-soft focus:border-lamplight focus:outline-none"
        />
      </div>

      <div className="flex gap-4">
        <label className="flex items-center gap-2 text-sm text-text-soft">
          <input type="radio" name="calendar_type" value="solar" defaultChecked />
          양력
        </label>
        <label className="flex items-center gap-2 text-sm text-text-soft">
          <input type="radio" name="calendar_type" value="lunar" />
          음력
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm text-moon-grey" htmlFor="birth_time">
          태어난 시각 (선택)
        </label>
        <input
          id="birth_time"
          type="time"
          name="birth_time"
          className="rounded-lg border border-moon-grey/30 bg-paper-dim px-4 py-3 text-text-soft focus:border-lamplight focus:outline-none"
        />
        <p className="text-xs text-moon-grey">{copy.counselor.birthTimeUnsure}</p>
      </div>

      {state.status === "error" && (
        <p className="text-sm text-ember">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-lg bg-lamplight px-5 py-2.5 text-sm font-medium text-ink-night disabled:opacity-60"
      >
        {pending ? "저장하는 중…" : "여기 두고 갈게"}
      </button>
    </form>
  );
}
