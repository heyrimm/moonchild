import { Solar, Lunar } from "lunar-javascript";
import { ganzhiToKo, wuxingCharsToKo } from "./hanja";

// 기획서 §7: "반드시 코드로 계산. Claude에게 계산시키면 틀린다."
// 절기 기준 월주·년주 경계까지 처리하는 만세력 계산은 lunar-javascript에
// 위임 (오픈소스, 의존성 없음) — 간지 계산 자체는 중국/한국이 같은 체계라
// 그대로 쓸 수 있고, 표시만 한글 독음으로 바꾼다.

export type SajuInput = {
  birthDate: string; // YYYY-MM-DD
  birthTime: string | null; // HH:MM, 모르면 null
  calendarType: "solar" | "lunar";
};

export type SajuPalja = {
  year: string;
  month: string;
  day: string;
  time: string | null;
  elementCounts: Record<string, number>;
  timeUnknown: boolean;
};

export function calculateSaju({
  birthDate,
  birthTime,
  calendarType,
}: SajuInput): SajuPalja {
  const [y, m, d] = birthDate.split("-").map(Number);
  const timeUnknown = !birthTime;
  const [hh, mm] = (birthTime ?? "12:00").split(":").map(Number);

  const lunar =
    calendarType === "solar"
      ? Solar.fromYmdHms(y, m, d, hh, mm, 0).getLunar()
      : Lunar.fromYmdHms(y, m, d, hh, mm, 0);

  const bazi = lunar.getEightChar();

  const elementCounts: Record<string, number> = {
    목: 0,
    화: 0,
    토: 0,
    금: 0,
    수: 0,
  };
  const wuxingSources = [
    bazi.getYearWuXing(),
    bazi.getMonthWuXing(),
    bazi.getDayWuXing(),
  ];
  if (!timeUnknown) wuxingSources.push(bazi.getTimeWuXing());
  for (const source of wuxingSources) {
    for (const element of wuxingCharsToKo(source)) {
      if (element in elementCounts) elementCounts[element] += 1;
    }
  }

  return {
    year: ganzhiToKo(bazi.getYear()),
    month: ganzhiToKo(bazi.getMonth()),
    day: ganzhiToKo(bazi.getDay()),
    time: timeUnknown ? null : ganzhiToKo(bazi.getTime()),
    elementCounts,
    timeUnknown,
  };
}
