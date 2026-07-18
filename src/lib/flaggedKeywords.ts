// Mirrors the seed rows in supabase/migrations/0001_init.sql (flagged_keywords).
// Soft nudge only — 기획서 §4-1: "차단이 아니라, 게시 직전 상담 배너를
// 한 번 보여주고 게시는 허용."
export const SELF_HARM_KEYWORDS = ["자살", "죽고싶", "자해", "극단적 선택"];

export function containsFlaggedKeyword(text: string) {
  return SELF_HARM_KEYWORDS.some((kw) => text.includes(kw));
}
