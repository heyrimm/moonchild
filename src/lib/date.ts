// "오늘" 판정은 전부 한국시간(KST) 기준으로 한다. 서버가 UTC로 돌면
// toISOString() 기반 날짜는 한국 기준 오전 9시에 하루가 바뀌어 버린다 —
// 타로/사주 하루 1회, chat 하루 한도, D+n 계산이 모두 이 유틸을 쓴다.

const kstDateFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
});

/** KST 기준 오늘 날짜 — "YYYY-MM-DD" */
export function todayKST(): string {
  return kstDateFormat.format(new Date());
}

/** KST 기준 오늘 0시 — timestamptz 컬럼(created_at 등) 비교용 ISO 문자열 */
export function startOfTodayKST(): string {
  return `${todayKST()}T00:00:00+09:00`;
}
