-- moonchild — initial schema
--
-- Design priority (see 기획서 §8-1): anonymity is a policy problem, not a
-- code problem. The load-bearing decision in this file is that `user_id`
-- is never exposed via SELECT to any role other than the row's own owner.
-- Without that, two posts by the same person in different boards could be
-- correlated by id even though the UI never shows a stable identity —
-- defeating the "글 단위 익명" (per-post anonymity) model in §3-1.

create extension if not exists pgcrypto with schema extensions;
create extension if not exists moddatetime with schema extensions;

-- ---------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- auto-create a profile row when someone signs up
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- breakups — one active breakup timeline per user (기획서 §5)
-- ---------------------------------------------------------------------
create table public.breakups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  breakup_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

alter table public.breakups enable row level security;

create policy "breakups_all_own"
  on public.breakups for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create trigger breakups_set_updated_at
  before update on public.breakups
  for each row execute function extensions.moddatetime(updated_at);

-- ---------------------------------------------------------------------
-- posts — 방별 게시판 (기획서 §2)
-- ---------------------------------------------------------------------
create type public.board_slug as enum (
  'grief_fresh',        -- 갓 이별 (D+30 이내)
  'contact_urge',       -- 연락 참는 중
  'travel_consider',    -- 재회 고민방 (slug는 역사적 이유로 유지)
  'recovery_progress',  -- 극복 진행 중
  'almost_there',       -- 거의 다 왔다
  'untold_story',       -- 말 못 한 이야기 (특수 케이스 전용)
  'silent_diary'        -- 무응답 일기장 (댓글 불가)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  board public.board_slug not null,
  title text,
  content text not null,
  d_day integer not null,
  created_at timestamptz not null default now()
);

create index posts_board_created_at_idx on public.posts (board, created_at desc);

alter table public.posts enable row level security;

-- community-wide read; ownership is enforced separately from visibility
create policy "posts_select_all"
  on public.posts for select
  to authenticated
  using (true);

create policy "posts_insert_own"
  on public.posts for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "posts_update_own"
  on public.posts for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "posts_delete_own"
  on public.posts for delete
  to authenticated
  using (auth.uid() = user_id);

-- hide user_id from every role, including the owner's own SELECT list —
-- the app never needs to read it back, only the RLS engine does
revoke select on public.posts from authenticated, anon;
grant select (id, board, title, content, d_day, created_at) on public.posts to authenticated;
grant insert (user_id, board, title, content) on public.posts to authenticated;
grant update (title, content) on public.posts to authenticated;
grant delete on public.posts to authenticated;

-- d_day is always server-computed from the caller's breakup date, never
-- client-supplied, so a post's badge can't be spoofed
create function public.assign_post_dday()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  b_date date;
begin
  select breakup_date into b_date from public.breakups where user_id = new.user_id;

  if b_date is null then
    raise exception 'breakup_date_required'
      using hint = 'register a breakup date before posting';
  end if;

  new.d_day := (current_date - b_date);
  return new;
end;
$$;

create trigger trg_assign_post_dday
  before insert on public.posts
  for each row execute function public.assign_post_dday();

-- ---------------------------------------------------------------------
-- comments — 글 단위로 재발급되는 익명 번호 (기획서 §3-1)
-- ---------------------------------------------------------------------
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  anon_name text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index comments_post_id_created_at_idx on public.comments (post_id, created_at);

alter table public.comments enable row level security;

create policy "comments_select_all"
  on public.comments for select
  to authenticated
  using (true);

create policy "comments_insert_own"
  on public.comments for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and not exists (
      select 1 from public.posts p
      where p.id = post_id and p.board = 'silent_diary'
    )
  );

create policy "comments_delete_own"
  on public.comments for delete
  to authenticated
  using (auth.uid() = user_id);

revoke select on public.comments from authenticated, anon;
grant select (id, post_id, anon_name, content, created_at) on public.comments to authenticated;
grant insert (post_id, content) on public.comments to authenticated;
grant delete on public.comments to authenticated;

-- server-assigns "글쓴이" / "익명1", "익명2" … scoped to a single post so
-- identities never persist or become comparable across posts
create function public.assign_comment_anon_name()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  post_author uuid;
  existing_name text;
  next_num int;
begin
  select user_id into post_author from public.posts where id = new.post_id;

  if new.user_id = post_author then
    new.anon_name := '글쓴이';
    return new;
  end if;

  select anon_name into existing_name
  from public.comments
  where post_id = new.post_id and user_id = new.user_id
  limit 1;

  if existing_name is not null then
    new.anon_name := existing_name;
    return new;
  end if;

  select count(distinct user_id) + 1 into next_num
  from public.comments
  where post_id = new.post_id and user_id <> post_author;

  new.anon_name := '익명' || next_num;
  return new;
end;
$$;

create trigger trg_assign_comment_anon_name
  before insert on public.comments
  for each row execute function public.assign_comment_anon_name();

-- ---------------------------------------------------------------------
-- reactions — 공감(하트) 하나뿐, 카운트만 공개 (기획서 §3-4)
-- ---------------------------------------------------------------------
create table public.reactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid references public.posts (id) on delete cascade,
  comment_id uuid references public.comments (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint reactions_single_target check (
    (post_id is not null and comment_id is null)
    or (post_id is null and comment_id is not null)
  ),
  unique (user_id, post_id),
  unique (user_id, comment_id)
);

alter table public.reactions enable row level security;

-- no general SELECT policy: reactor identity is never exposed, not even
-- as an anonymized list — only aggregate counts, via the RPCs below
create policy "reactions_insert_own"
  on public.reactions for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "reactions_delete_own"
  on public.reactions for delete
  to authenticated
  using (auth.uid() = user_id);

create function public.reaction_count(target_post uuid default null, target_comment uuid default null)
returns bigint
language sql
security definer
set search_path = public
stable
as $$
  select count(*) from public.reactions
  where (target_post is not null and post_id = target_post)
     or (target_comment is not null and comment_id = target_comment);
$$;

create function public.has_reacted(target_post uuid default null, target_comment uuid default null)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.reactions
    where user_id = auth.uid()
      and ((target_post is not null and post_id = target_post)
        or (target_comment is not null and comment_id = target_comment))
  );
$$;

grant execute on function public.reaction_count(uuid, uuid) to authenticated;
grant execute on function public.has_reacted(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------
-- contact_streaks — "연락 참는 중" 방 스트릭 (기획서 §3-2, §3-3)
-- ---------------------------------------------------------------------
create table public.contact_streaks (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  last_contact_date date not null default current_date,
  current_streak integer not null default 0,
  best_streak integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.contact_streaks enable row level security;

create policy "contact_streaks_all_own"
  on public.contact_streaks for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create trigger contact_streaks_set_updated_at
  before update on public.contact_streaks
  for each row execute function extensions.moddatetime(updated_at);

-- "오늘 연락 참았다" — resets the clock and bumps the streak by one day
create function public.log_contact_resist()
returns public.contact_streaks
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.contact_streaks;
begin
  insert into public.contact_streaks (user_id, last_contact_date, current_streak, best_streak)
  values (auth.uid(), current_date, 1, 1)
  on conflict (user_id) do update
  set
    current_streak = case
      when public.contact_streaks.last_contact_date = current_date then public.contact_streaks.current_streak
      else public.contact_streaks.current_streak + 1
    end,
    best_streak = greatest(
      public.contact_streaks.best_streak,
      case
        when public.contact_streaks.last_contact_date = current_date then public.contact_streaks.current_streak
        else public.contact_streaks.current_streak + 1
      end
    ),
    last_contact_date = current_date,
    updated_at = now()
  returning * into result;

  return result;
end;
$$;

grant execute on function public.log_contact_resist() to authenticated;

-- "오늘 참은 사람 N명" — 게시판 상단 집계 카운터. 개별 사용자 행은 노출하지 않는다.
create function public.today_resist_count()
returns bigint
language sql
security definer
set search_path = public
stable
as $$
  select count(*) from public.contact_streaks
  where last_contact_date = current_date;
$$;

grant execute on function public.today_resist_count() to authenticated;

-- ---------------------------------------------------------------------
-- reports — 신고 (기획서 §4)
-- ---------------------------------------------------------------------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid references public.posts (id) on delete cascade,
  comment_id uuid references public.comments (id) on delete cascade,
  reason text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  constraint reports_single_target check (
    (post_id is not null and comment_id is null)
    or (post_id is null and comment_id is not null)
  )
);

alter table public.reports enable row level security;

create policy "reports_insert_own"
  on public.reports for insert
  to authenticated
  with check (auth.uid() = reporter_id);

create policy "reports_select_own"
  on public.reports for select
  to authenticated
  using (auth.uid() = reporter_id);

-- ---------------------------------------------------------------------
-- flagged_keywords — 자기 위해/의료 키워드 감지용 참조 테이블 (기획서 §4-1)
-- read-only reference data; content managed via the SQL editor / service role
-- ---------------------------------------------------------------------
create table public.flagged_keywords (
  id uuid primary key default gen_random_uuid(),
  keyword text not null unique,
  category text not null,
  created_at timestamptz not null default now()
);

alter table public.flagged_keywords enable row level security;

create policy "flagged_keywords_select_all"
  on public.flagged_keywords for select
  to authenticated
  using (true);

insert into public.flagged_keywords (keyword, category) values
  ('자살', 'self_harm'),
  ('죽고싶', 'self_harm'),
  ('자해', 'self_harm'),
  ('극단적 선택', 'self_harm');
