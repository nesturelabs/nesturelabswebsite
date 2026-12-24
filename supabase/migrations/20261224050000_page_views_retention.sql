-- Keep page_views from growing forever: every night, delete views older than
-- 13 months. The Analytics screen shows at most 90 days, so nothing it can
-- display is lost, and the table stays well under the Free plan's database quota.
--
-- The 13-month figure is also stated in the privacy policy
-- (apps/web/src/app/privacy/page.tsx) and on the Analytics screen; change all three together.

-- As Supabase documents it (https://supabase.com/docs/guides/cron/install).
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;

-- Scheduling an existing job name replaces it, so re-running this doesn't add a second job.
-- 03:15 UTC daily; page_views_created_at_idx makes the delete an index range scan.
select cron.schedule(
  'prune-page-views',
  '15 3 * * *',
  $$delete from public.page_views where created_at < now() - interval '13 months'$$
);
