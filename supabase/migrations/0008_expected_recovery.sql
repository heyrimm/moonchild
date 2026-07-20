-- 개인별 회복 기간 (STRATEGY.md — 자기 궤적 리플렉션).
-- 온보딩에서 "얼마나 걸릴 것 같아?"에 스스로 적은 예상 회복 일수를 저장한다.
-- 이 값이 보름달에 닿는 시점 — 달 위상은 D+n을 이 기간에 대한 비율로 환산해
-- 연속으로 채워진다. 앱이 계산·예측하는 값이 아니라 사용자 입력이라 거짓이 없다.
--
-- nullable: 온보딩에서 비워둘 수 있고(예측을 강요하지 않는다), null이면 코드가
-- 기본 60일로 폴백한다. 언제든 수정 가능해야 하므로(예상일이 지나도 실패가
-- 아니다) breakups의 기존 update grant(0002)를 그대로 쓴다.

alter table public.breakups
  add column expected_recovery_days integer
  check (expected_recovery_days is null or expected_recovery_days > 0);
