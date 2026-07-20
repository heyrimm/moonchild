"use client";

import { useActionState } from "react";
import { signInWithMagicLink, type LoginState } from "./actions";

const initialState: LoginState = { status: "idle" };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(
    signInWithMagicLink,
    initialState,
  );

  if (state.status === "sent") {
    return (
      <p className="text-balance text-sm text-text-soft">
        메일함을 확인해 봐. 로그인 링크를 보냈어.
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input
        type="email"
        name="email"
        required
        placeholder="이메일 주소"
        className="rounded-lg border border-moon-grey/30 bg-paper-dim px-4 py-3 text-text-soft placeholder:text-moon-grey focus:border-lamplight focus:outline-none"
      />
      {state.status === "error" && (
        <p className="text-sm text-ember">{state.message}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-lamplight px-4 py-3 font-medium text-ink-night transition disabled:opacity-60"
      >
        {pending ? "보내는 중…" : "로그인 링크 받기"}
      </button>
    </form>
  );
}
