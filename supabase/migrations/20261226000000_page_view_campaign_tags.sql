-- Campaign attribution. page_views keeps the referring site's host and never a
-- query string, so a visit could be traced to facebook.com but not to the post
-- that sent it. A landing URL may now carry ?from=<tag> (e.g. fb-launch); the
-- tag is recorded on entry views only. It names a post or ad, never a person:
-- no IP, visitor id or session id is added.
--
-- The check also limits the characters, not only the length: the website's key
-- can insert directly, and a tag must never be able to hold an email or free text.
-- Nullable, no default: an untagged visit is normal and still inserts. The
-- existing insert-only policy covers the new column; no read policy is added.
alter table public.page_views
  add column if not exists campaign_tag text check (campaign_tag ~ '^[a-z0-9-]{1,32}$');

-- page_view_stats gains a `campaigns` key (label = tag, count of entry visits,
-- top 20). Every other key is unchanged: the admin Analytics screen reads them.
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
      ) dv), '[]'::jsonb),
    'campaigns', coalesce((
      select jsonb_agg(cp) from (
        select campaign_tag as label, count(*) as count
        from v where is_entry and campaign_tag is not null group by 1 order by 2 desc, 1 limit 20
      ) cp), '[]'::jsonb)
  );
$$;

-- Still only the secret key (service_role) may run it.
revoke execute on function public.page_view_stats(timestamptz) from public, anon, authenticated;
grant execute on function public.page_view_stats(timestamptz) to service_role;
