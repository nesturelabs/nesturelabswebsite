-- Inbox state for contact messages: when each was read and archived (null = not yet).
-- Existing table, so existing grants already cover the new columns; the
-- website's insert-only access is unchanged and new rows arrive unread.
alter table public.contact_submissions
  add column if not exists read_at timestamptz,
  add column if not exists archived_at timestamptz;

create index if not exists contact_submissions_inbox_idx
  on public.contact_submissions (archived_at, created_at desc);
