// 기획서 §6: D+n을 달의 위상으로 표현한다. 삭(새 이별)에서 보름달(회복)로
// 차오르는 편도 진행만 다룬다 — 되돌아가는 위상은 없다.
//
// 보름(회복 완성)에 닿는 날은 사용자마다 다르다. 온보딩에서 스스로 적은 예상
// 회복 일수(expected_recovery_days)를 보름으로 놓고, D+n을 그 기간에 대한
// 비율(0~1)로 환산한다. MoonDisc는 이 비율을 NASA의 실제 지형·조명 렌더
// 101장에 매핑한다 — 5단계 계단이나 인공 마스크 없이 매일 조금씩 차오른다.
//
// 예상일을 지나면 비율은 1(보름)에서 멈춘다. "다 찼는데 왜 아직도"라는 판정은
// 하지 않는다(다그치지 않음) — 넘긴 날의 다정한 문구는 copy.home.overrun.

import { todayKST } from "@/lib/date";

// 온보딩에서 예상 기간을 비워둔 사용자의 폴백.
export const DEFAULT_RECOVERY_DAYS = 60;

// maxFraction: 예상 회복 기간 대비 D+n 비율의 상한. 기존 60일 고정 시절의
// 구간(3/14/30/60일)을 비율로 옮긴 것 — 어떤 기간을 적어도 같은 리듬으로 찬다.
// label은 접근성 alt 텍스트용.
const PHASES = [
  { maxFraction: 3 / 60, label: "삭" },
  { maxFraction: 14 / 60, label: "초승" },
  { maxFraction: 30 / 60, label: "상현" },
  { maxFraction: 1, label: "차오르는 달" },
  { maxFraction: Infinity, label: "보름" },
] as const;

// D+n을 예상 회복 기간에 대한 0~1 비율로. 음수·초과는 [0,1]로 클램프.
export function moonFraction(dDay: number, expectedDays?: number | null) {
  const recoveryDays =
    expectedDays && expectedDays > 0 ? expectedDays : DEFAULT_RECOVERY_DAYS;
  return Math.min(Math.max(dDay / recoveryDays, 0), 1);
}

export function moonFrame(dDay: number, expectedDays?: number | null) {
  return Math.round(moonFraction(dDay, expectedDays) * 100);
}

export function moonPhaseForDDay(dDay: number, expectedDays?: number | null) {
  const fraction = moonFraction(dDay, expectedDays);
  if (fraction >= 1) return PHASES[PHASES.length - 1];
  return (
    PHASES.find((p) => fraction <= p.maxFraction) ?? PHASES[PHASES.length - 1]
  );
}

export function formatDDay(dDay: number) {
  return dDay <= 0 ? "D-DAY" : `D+${dDay}`;
}

export function daysSince(dateStr: string) {
  const toUTCMidnight = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.floor(
    (toUTCMidnight(todayKST()) - toUTCMidnight(dateStr)) / 86_400_000,
  );
}
