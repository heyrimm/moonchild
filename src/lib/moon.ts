// 기획서 §6: D+n을 달의 위상으로 표현한다. 삭(새 이별)에서 보름달(회복)로
// 차오르는 편도 진행만 다룬다 — 되돌아가는 위상은 없다.
//
// 실사 위상 사진 5장(NASA, public domain / CC BY 2.0)을 D+n 구간별로 그대로
// 보여준다 — 사진 위에 다크서클을 얹어 위상을 흉내 내지 않는다.

import { todayKST } from "@/lib/date";

const FULL_MOON_AT_DAY = 60;

const PHASES = [
  { max: 3, label: "삭", image: "/moon/new.webp" },
  { max: 14, label: "초승", image: "/moon/waxing-crescent.webp" },
  { max: 30, label: "상현", image: "/moon/first-quarter.webp" },
  { max: FULL_MOON_AT_DAY, label: "차오르는 달", image: "/moon/waxing-gibbous.webp" },
  { max: Infinity, label: "보름", image: "/moon/full.webp" },
] as const;

export function moonPhaseForDDay(dDay: number) {
  return PHASES.find((p) => dDay <= p.max) ?? PHASES[PHASES.length - 1];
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
