-- What visitors ask the site chatbot, so the admin and the office can see what
-- people want to know and where the bot had nothing to show. One row per chat
-- request: the visitor's latest question (contact details scrubbed out by
-- scrubQuestion() in apps/web/src/lib/chatQuestions.ts), the place the bot
-- showed (if any) and whether a lead was captured. No reply, no visitor,
-- session, IP or user agent: nothing that identifies a person.
create table if not exists public.chat_questions (
  id            bigint generated always as identity primary key,
  question      text not null check (char_length(question) between 1 and 500),
  -- The place show_on_site sent (from the guide allowlist), else null.
  showed_place  text check (char_length(showed_place) <= 200),
  captured_lead boolean not null default false,
  created_at    timestamptz not null default now()
);

create index if not exists chat_questions_created_at_idx on public.chat_questions (created_at);

-- Insert-only for the website's key, like contact_submissions and page_views:
-- it can record a question but never read them back. The admin reads with the
-- secret key through chat_question_stats().
alter table public.chat_questions enable row level security;
revoke all on public.chat_questions from anon, authenticated;
grant insert on public.chat_questions to anon, authenticated;
-- Explicit for the admin: chat_question_stats() runs as the caller, so it needs to read.
grant select, insert, delete on public.chat_questions to service_role;

drop policy if exists "Website records chat questions" on public.chat_questions;
create policy "Website records chat questions"
  on public.chat_questions for insert to anon, authenticated
  with check (true);

-- Totals plus the 40 newest questions since `since`, for the Analytics screen and the office.
create or replace function public.chat_question_stats(since timestamptz)
returns jsonb
language sql
stable
set search_path = public
as $$
  with q as (select * from public.chat_questions where created_at >= since)
  select jsonb_build_object(
    'total', (select count(*) from q),
    'with_place', (select count(*) from q where showed_place is not null),
    'captured', (select count(*) from q where captured_lead),
    'recent', coalesce((
      select jsonb_agg(r order by r.created_at desc) from (
        select question, showed_place, captured_lead, created_at
        from q order by created_at desc limit 40
      ) r), '[]'::jsonb)
  );
$$;

revoke execute on function public.chat_question_stats(timestamptz) from public, anon, authenticated;
grant execute on function public.chat_question_stats(timestamptz) to service_role;

-- Same retention as page_views: questions older than 13 months are deleted
-- nightly. Also stated in the privacy policy and on the Analytics screen.
-- pg_cron is installed by *_page_views_retention.sql. Don't create it again here: Supabase's grant script
-- re-runs even with "if not exists" and fails with 2BP01 "dependent privileges exist".
select cron.schedule(
  'prune-chat-questions',
  '20 3 * * *',
  $$delete from public.chat_questions where created_at < now() - interval '13 months'$$
);
