-- 달빛 상담소 — 이별 사주 (기획서 §7). 생년월일은 breakups처럼 한 번 등록해
-- 두고, 실제 사주팔자 계산은 서버 코드(lunar-javascript)가 담당한다 —
-- Claude에게는 계산된 결과만 넘긴다. 해석은 타로와 같은 하루 1회 패턴.

create table public.birth_info (
  user_id uuid primary key references public.profiles (id) on delete cascade default auth.uid(),
  birth_date date not null,
  birth_time time,
  calendar_type text not null check (calendar_type in ('solar', 'lunar')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.birth_info enable row level security;

create policy "birth_info_all_own"
  on public.birth_info for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create trigger birth_info_set_updated_at
  before update on public.birth_info
  for each row execute function extensions.moddatetime(updated_at);

grant select, insert, update, delete on public.birth_info to authenticated;

create table public.saju_reads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  read_date date not null default current_date,
  year_pillar text not null,
  month_pillar text not null,
  day_pillar text not null,
  time_pillar text,
  situation text,
  d_day integer not null,
  interpretation text not null,
  created_at timestamptz not null default now(),
  unique (user_id, read_date)
);

alter table public.saju_reads enable row level security;

create policy "saju_reads_select_own"
  on public.saju_reads for select
  to authenticated
  using (auth.uid() = user_id);

create policy "saju_reads_insert_own"
  on public.saju_reads for insert
  to authenticated
  with check (auth.uid() = user_id);

grant select, insert on public.saju_reads to authenticated;
