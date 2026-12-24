-- First-party, cookieless visit analytics. One row per page view, holding
-- nothing that identifies a person: no IP, no user agent, no visitor id.
-- A "visit" is a view that arrived from outside the site (is_entry), which
-- counts visits without having to recognise anyone between pages.

create table if not exists public.page_views (
  id            bigint generated always as identity primary key,
  path          text not null check (char_length(path) between 1 and 300 and path like '/%'),
  referrer_host text check (char_length(referrer_host) between 1 and 255),
  country       text check (country ~ '^[A-Z]{2}$'),
  device        text not null check (device in ('mobile', 'tablet', 'desktop')),
  is_entry      boolean not null default false,
  created_at    timestamptz not null default now()
);

create index if not exists page_views_created_at_idx on public.page_views (created_at desc);

-- Insert-only for the website's key, like contact_submissions: it can record a
-- view but never read the data back. The admin reads with the secret key.
alter table public.page_views enable row level security;
revoke all on public.page_views from anon, authenticated;
grant insert on public.page_views to anon, authenticated;
-- Explicit for the admin (see blog_posts migration): page_view_stats() runs as the caller, so it needs to read.
grant select, insert, delete on public.page_views to service_role;

drop policy if exists "Website records page views" on public.page_views;
create policy "Website records page views"
  on public.page_views for insert to anon, authenticated
  with check (true);

-- Everything the admin's Analytics screen shows, aggregated here so it never
-- has to download raw rows. Days with no traffic are absent from `daily`.
create or replace function public.page_view_stats(since timestamptz)
returns jsonb
language sql
stable
set search_path = public
as $$
  with v as (select * from public.page_views where created_at >= since)
  select jsonb_build_object(
    'visits', (select count(*) from v where is_entry),
    'views', (select count(*) from v),
    'daily', coalesce((
      select jsonb_agg(d order by d.day) from (
        select (created_at at time zone 'utc')::date as day,
               count(*) filter (where is_entry) as visits,
               count(*) as views
        from v group by 1
      ) d), '[]'::jsonb),
    'pages', coalesce((
      select jsonb_agg(p) from (
        select path as label, count(*) as count from v group by 1 order by 2 desc, 1 limit 10
      ) p), '[]'::jsonb),
    'referrers', coalesce((
      select jsonb_agg(r) from (
        select coalesce(referrer_host, 'Direct') as label, count(*) as count
        from v where is_entry group by 1 order by 2 desc, 1 limit 10
      ) r), '[]'::jsonb),
    'countries', coalesce((
      select jsonb_agg(c) from (
        select coalesce(country, 'Unknown') as label, count(*) as count
        from v where is_entry group by 1 order by 2 desc, 1 limit 10
      ) c), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(dv) from (
        select device as label, count(*) as count from v where is_entry group by 1 order by 2 desc
      ) dv), '[]'::jsonb)
  );
$$;

-- Only the secret key (service_role) may run it; the website's key can't read stats.
revoke execute on function public.page_view_stats(timestamptz) from public, anon, authenticated;
grant execute on function public.page_view_stats(timestamptz) to service_role;
