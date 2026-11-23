-- Nesture Labs — initial backend schema.
--
-- Privilege model:
--   * apps/web (the public site) uses the PUBLISHABLE key (role `anon`): it can
--     read published content and submit the contact form, nothing else.
--     That boundary is enforced here, by grants + row-level security.
--   * apps/admin (the CMS) uses the SECRET key (role `service_role`) on the
--     server only. It bypasses RLS; access to it is gated by the admin login.
--
-- Every statement is idempotent, so this file is safe to run more than once
-- (e.g. pasted into the Supabase SQL editor twice).

-- ---------------------------------------------------------------------------
-- updated_at bookkeeping
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.admin_users (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique check (email = lower(email)),
  name          text not null,
  password_hash text not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Singleton row (id is always 'main') holding the editable copy for the
-- structural sections (hero, services, stats, CTA, company info...). The apps
-- validate it against siteContentSchema in packages/content.
create table if not exists public.site_settings (
  id         text primary key default 'main' check (id = 'main'),
  content    jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  sector     text not null,
  category   text not null,
  summary    text not null,
  stack      text[] not null default '{}',
  result     text,
  image_url  text,
  live_url   text,
  sort_order integer not null default 0,
  published  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id          uuid primary key default gen_random_uuid(),
  quote       text not null,
  client_name text not null,
  role        text not null,
  company     text not null,
  rating      smallint not null default 5 check (rating between 1 and 5),
  avatar_url  text,
  sort_order  integer not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.faq_items (
  id         uuid primary key default gen_random_uuid(),
  question   text not null,
  answer     text not null,
  sort_order integer not null default 0,
  published  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Written by the public contact form, so its limits live here as well as in
-- the API route's validation.
create table if not exists public.contact_submissions (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 200),
  email      text not null check (char_length(email) between 3 and 320 and email like '_%@_%'),
  message    text not null check (char_length(message) between 1 and 4000),
  source     text not null default 'website' check (char_length(source) <= 50),
  created_at timestamptz not null default now()
);

create index if not exists projects_published_sort_idx on public.projects (published, sort_order);
create index if not exists testimonials_published_sort_idx on public.testimonials (published, sort_order);
create index if not exists faq_items_published_sort_idx on public.faq_items (published, sort_order);
create index if not exists contact_submissions_created_at_idx on public.contact_submissions (created_at desc);

create or replace trigger set_updated_at before update on public.admin_users
  for each row execute function public.set_updated_at();
create or replace trigger set_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();
create or replace trigger set_updated_at before update on public.projects
  for each row execute function public.set_updated_at();
create or replace trigger set_updated_at before update on public.testimonials
  for each row execute function public.set_updated_at();
create or replace trigger set_updated_at before update on public.faq_items
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Access control
-- ---------------------------------------------------------------------------
alter table public.admin_users         enable row level security;
alter table public.site_settings       enable row level security;
alter table public.projects            enable row level security;
alter table public.testimonials        enable row level security;
alter table public.faq_items           enable row level security;
alter table public.contact_submissions enable row level security;

-- Grants on top of RLS: the publishable key's roles only get the privileges
-- the website actually needs, even if a permissive policy is added later.
revoke all on public.admin_users, public.contact_submissions from anon, authenticated;
revoke insert, update, delete, truncate, references, trigger
  on public.site_settings, public.projects, public.testimonials, public.faq_items
  from anon, authenticated;
grant select on public.site_settings, public.projects, public.testimonials, public.faq_items
  to anon, authenticated;
grant insert on public.contact_submissions to anon, authenticated;

drop policy if exists "Website reads site settings" on public.site_settings;
create policy "Website reads site settings"
  on public.site_settings for select to anon, authenticated
  using (true);

drop policy if exists "Website reads published projects" on public.projects;
create policy "Website reads published projects"
  on public.projects for select to anon, authenticated
  using (published);

drop policy if exists "Website reads published testimonials" on public.testimonials;
create policy "Website reads published testimonials"
  on public.testimonials for select to anon, authenticated
  using (published);

drop policy if exists "Website reads published FAQ entries" on public.faq_items;
create policy "Website reads published FAQ entries"
  on public.faq_items for select to anon, authenticated
  using (published);

-- Insert-only: the site can submit messages but never read them back.
drop policy if exists "Website submits contact messages" on public.contact_submissions;
create policy "Website submits contact messages"
  on public.contact_submissions for insert to anon, authenticated
  with check (true);

-- admin_users deliberately has no policies: only the secret key can read it.
