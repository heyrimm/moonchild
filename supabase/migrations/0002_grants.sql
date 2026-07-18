-- 0001 enabled RLS and wrote policies for every table, but RLS policies
-- only ever narrow which *rows* a role can see/touch — Postgres still
-- requires a separate table-level GRANT before a role can run the
-- statement at all. `posts`/`comments` got this explicitly (their whole
-- point is column-level grants to hide user_id). Everything else relied
-- on Supabase's dashboard auto-granting privileges to `authenticated`,
-- which only happens for tables created through the dashboard's table
-- editor with "Automatically expose new tables" on — not for tables
-- created via SQL, and not on this project since that box is unchecked.

grant select, update on public.profiles to authenticated;

grant select, insert, update, delete on public.breakups to authenticated;

grant insert, delete on public.reactions to authenticated;

grant select on public.contact_streaks to authenticated;

grant select, insert on public.reports to authenticated;

grant select on public.flagged_keywords to authenticated;
