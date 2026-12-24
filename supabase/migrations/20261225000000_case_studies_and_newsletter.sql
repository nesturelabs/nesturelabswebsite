-- Case studies: each portfolio project gets a markdown write-up, shown at
-- /portfolio/[slug] (the slug is derived from the title, like service pages).
-- Existing table, so its existing grants and RLS policy cover the new column.
alter table public.projects add column if not exists body text not null default '';


-- Newsletter signups from the website. One row per address (case-insensitive).
-- Holds the address, where it was signed up from, and when — nothing else.
create table if not exists public.newsletter_subscribers (
  id         bigint generated always as identity primary key,
  email      text not null check (char_length(email) between 3 and 254 and email like '%_@_%'),
  source     text not null default 'website' check (char_length(source) between 1 and 40),
  created_at timestamptz not null default now()
);

create unique index if not exists newsletter_subscribers_email_idx
  on public.newsletter_subscribers (lower(email));

-- Insert-only for the website's key, like contact_submissions: it can add an
-- address but never read the list back. The admin reads and removes with the secret key.
alter table public.newsletter_subscribers enable row level security;
revoke all on public.newsletter_subscribers from anon, authenticated;
grant insert on public.newsletter_subscribers to anon, authenticated;
-- Explicit for the admin (see the blog_posts migration for why).
grant select, insert, delete on public.newsletter_subscribers to service_role;

drop policy if exists "Website adds newsletter subscribers" on public.newsletter_subscribers;
create policy "Website adds newsletter subscribers"
  on public.newsletter_subscribers for insert to anon, authenticated
  with check (true);
