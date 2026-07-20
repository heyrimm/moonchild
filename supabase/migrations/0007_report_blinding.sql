-- 신고 처리 — 글/댓글 블라인드 (STRATEGY.md 기술 부채 #3, 출시 전 필수).
-- 별도 운영자 화면은 만들지 않는다 — 1인 운영 규모에서는 Supabase SQL
-- Editor(서비스 역할, RLS 우회)로 충분하다. is_blinded는 authenticated에게
-- SELECT만 허용하고 UPDATE grant는 주지 않는다 — 사용자가 스스로 블라인드를
-- 풀거나 걸 수 없고, 오직 서비스 역할만 켤 수 있다.

alter table public.posts add column is_blinded boolean not null default false;
alter table public.comments add column is_blinded boolean not null default false;

grant select (is_blinded) on public.posts to authenticated;
grant select (is_blinded) on public.comments to authenticated;

-- reports.status는 이미 select/insert만 authenticated에게 있고 update grant가
-- 없다 (0001_init.sql). 상태 변경(resolved/dismissed)도 서비스 역할 전용으로
-- 그대로 둔다 — 신고자 본인이 자기 신고의 처리 상태를 바꿀 수 없어야 한다.
