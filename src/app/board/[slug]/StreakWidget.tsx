"use client";

import { useState, useTransition } from "react";
import { logResist } from "./streak-actions";

export function StreakWidget({
  currentStreak,
  loggedToday,
  todayCount,
}: {
  currentStreak: number;
  loggedToday: boolean;
  todayCount: number;
}) {
  const [pending, startTransition] = useTransition();
  const [justLogged, setJustLogged] = useState(false);

  const done = loggedToday || justLogged;

  return (
    <div className="mb-6 rounded-xl bg-paper-dim px-5 py-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-text-soft">
            연속 {currentStreak}일째 참는 중
          </p>
          <p className="mt-0.5 text-xs text-moon-grey">
            오늘 참은 사람 {todayCount}명
          </p>
        </div>
        <button
          type="button"
          disabled={pending || done}
          onClick={() =>
            startTransition(async () => {
              await logResist();
              setJustLogged(true);
            })
          }
          className="rounded-lg bg-lamplight px-4 py-2 text-xs font-medium text-ink-night disabled:opacity-60"
        >
          {done ? "오늘은 기록했어요" : "오늘 연락 참았다"}
        </button>
      </div>
      {done && (
        <p className="mt-3 text-xs text-moon-grey">
          다음 D+1부터. 여기까지 온 것도 기록이야.
        </p>
      )}
    </div>
  );
}
