-- Earlier versions of the site content, so a bad save can be undone. Each row
-- is a version that was replaced, with who replaced it and when; the admin
-- keeps the 20 most recent.

create table if not exists public.site_settings_history (
  id          bigint generated always as identity primary key,
  content     jsonb not null,
  replaced_by text,
  replaced_at timestamptz not null default now()
);

create index if not exists site_settings_history_replaced_at_idx
  on public.site_settings_history (replaced_at desc);

-- Admin-only, like admin_users: no policies, and the website's roles get nothing.
-- service_role is granted explicitly (see the blog_posts migration for why).
alter table public.site_settings_history enable row level security;
revoke all on public.site_settings_history from anon, authenticated;
grant select, insert, delete on public.site_settings_history to service_role;
