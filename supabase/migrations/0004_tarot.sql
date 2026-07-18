-- 달빛 상담소 — 타로 (기획서 §7). 사주는 만세력 계산이 별도로 필요해서
-- 이후 단계. 하루 1장 제한은 (user_id, draw_date) unique 제약으로 DB
-- 레벨에서 강제 — 클라이언트가 재요청해도 같은 날엔 새 행이 안 생긴다.

create table public.tarot_draws (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  draw_date date not null default current_date,
  card_id text not null,
  card_name text not null,
  orientation text not null check (orientation in ('upright', 'reversed')),
  category text not null,
  situation text,
  d_day integer not null,
  interpretation text not null,
  created_at timestamptz not null default now(),
  unique (user_id, draw_date)
);

alter table public.tarot_draws enable row level security;

create policy "tarot_draws_select_own"
  on public.tarot_draws for select
  to authenticated
  using (auth.uid() = user_id);

create policy "tarot_draws_insert_own"
  on public.tarot_draws for insert
  to authenticated
  with check (auth.uid() = user_id);

grant select, insert on public.tarot_draws to authenticated;
