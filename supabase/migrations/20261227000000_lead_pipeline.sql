-- Lead pipeline (CRM-lite) on contact messages: a status, private notes and a
-- follow-up date. Limits mirror apps/admin/src/lib/pipeline.ts.
-- Existing table, so the existing grants cover the new columns (service_role
-- included); only the admin's secret key reads or changes them.
alter table public.contact_submissions
  add column if not exists status text not null default 'new'
    check (status in ('new', 'contacted', 'quoted', 'won', 'lost')),
  add column if not exists notes text not null default ''
    check (char_length(notes) <= 5000),
  add column if not exists follow_up_on date;

create index if not exists contact_submissions_follow_up_idx
  on public.contact_submissions (follow_up_on)
  where follow_up_on is not null;

-- The website's key may insert a message but not set its pipeline state:
-- a new row always arrives as an unread, unarchived new lead with no notes or reminder.
drop policy if exists "Website submits contact messages" on public.contact_submissions;
create policy "Website submits contact messages"
  on public.contact_submissions for insert to anon, authenticated
  with check (status = 'new' and notes = '' and follow_up_on is null and read_at is null and archived_at is null);
