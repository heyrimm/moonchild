-- None of the app's insert calls pass user_id/reporter_id explicitly —
-- intentionally, the client should never need to state its own identity.
-- But the RLS "with check (auth.uid() = user_id)" policies were evaluating
-- against NULL since these columns had no default, failing every insert.
-- Standard fix: default to the caller's own id.

alter table public.breakups alter column user_id set default auth.uid();
alter table public.posts alter column user_id set default auth.uid();
alter table public.comments alter column user_id set default auth.uid();
alter table public.reactions alter column user_id set default auth.uid();
alter table public.reports alter column reporter_id set default auth.uid();
