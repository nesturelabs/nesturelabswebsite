-- "Our Apps" (/apps): store links and screenshots on our own products, and a
-- per-app "notify me" waitlist. Limits mirror packages/content/src/apps.ts.
-- Run after 20261225000000_case_studies_and_newsletter.sql (projects.kind).

-- Existing table, so its existing grants and RLS policy cover the new columns.
alter table public.projects
  add column if not exists play_store_url text check (play_store_url is null or play_store_url ~ '^https://'),
  add column if not exists app_store_url  text check (app_store_url is null or app_store_url ~ '^https://'),
  add column if not exists screenshots    text[] not null default '{}' check (cardinality(screenshots) <= 8);

-- One row per address per app; holds the app, the address and when, nothing else.
create table if not exists public.app_waitlist (
  id         bigint generated always as identity primary key,
  app        text not null check (app ~ '^[a-z0-9-]{1,80}$'),
  email      text not null check (char_length(email) between 3 and 254 and email like '%_@_%'),
  created_at timestamptz not null default now()
);

create unique index if not exists app_waitlist_app_email_idx
  on public.app_waitlist (app, lower(email));

-- Insert-only for the website's key, like newsletter_subscribers: it can add an
-- address but never read the list back. The admin reads and removes with the secret key.
alter table public.app_waitlist enable row level security;
revoke all on public.app_waitlist from anon, authenticated;
grant insert on public.app_waitlist to anon, authenticated;
grant select, insert, delete on public.app_waitlist to service_role;

drop policy if exists "Website adds app waitlist signups" on public.app_waitlist;
create policy "Website adds app waitlist signups"
  on public.app_waitlist for insert to anon, authenticated
  with check (true);
