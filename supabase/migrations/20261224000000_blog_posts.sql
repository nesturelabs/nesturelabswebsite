-- Blog posts get their own table (with a body and a page each at /blog/[slug])
-- instead of living as title/excerpt pairs inside the site_settings JSON.

create table if not exists public.blog_posts (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title           text not null,
  category        text not null default 'web',
  excerpt         text not null default '',
  body            text not null default '',
  cover_image_url text,
  published_on    date not null default current_date,
  published       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists blog_posts_published_date_idx on public.blog_posts (published, published_on desc);

create or replace trigger set_updated_at before update on public.blog_posts
  for each row execute function public.set_updated_at();

-- Same access model as projects: the website's key may only read what's published.
alter table public.blog_posts enable row level security;
revoke insert, update, delete, truncate, references, trigger on public.blog_posts from anon, authenticated;
grant select on public.blog_posts to anon, authenticated;
-- Explicit for the admin too: since Supabase's Oct 2026 change, new public tables
-- aren't reachable through the API without a grant, even for the secret key.
grant select, insert, update, delete on public.blog_posts to service_role;

drop policy if exists "Website reads published blog posts" on public.blog_posts;
create policy "Website reads published blog posts"
  on public.blog_posts for select to anon, authenticated
  using (published);

-- Carry over any posts already edited in the CMS JSON, so moving to the table
-- loses nothing. They arrive without a body; one can be added in the admin.
-- The slug rule mirrors slugify() in packages/content/src/slug.ts.
insert into public.blog_posts (slug, title, category, excerpt, published_on)
select
  trim(both '-' from regexp_replace(replace(lower(p->>'title'), '&', ' and '), '[^a-z0-9]+', '-', 'g')),
  p->>'title',
  coalesce(nullif(p->>'category', ''), 'web'),
  coalesce(p->>'excerpt', ''),
  case when p->>'date' ~ '^\d{4}-\d{2}-\d{2}$' then (p->>'date')::date else current_date end
from public.site_settings s,
     jsonb_array_elements(coalesce(s.content->'blogPosts', '[]'::jsonb)) as p
where s.id = 'main'
  and coalesce(p->>'title', '') ~ '[A-Za-z0-9]'
on conflict (slug) do nothing;
