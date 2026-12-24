-- Case studies, newsletter signups and client testimonial invites.
--
-- Case studies: each portfolio project gets a markdown write-up, shown at
-- /portfolio/[slug] (the slug is derived from the title, like service pages).
-- Existing table, so its existing grants and RLS policy cover the new column.
alter table public.projects add column if not exists body text not null default '';

-- Whether a project was done for a client or is one of our own products. Drives the
-- "client projects" / "products" auto-counted stats and the badge on each case study.
alter table public.projects
  add column if not exists kind text not null default 'client' check (kind in ('client', 'product'));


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


-- Client testimonials by invitation. The admin creates an invite for one client
-- and sends them the link; only someone holding an unused, unexpired link can
-- submit, and what they submit arrives unpublished for the admin to approve.
-- Only a SHA-256 hash of each link's token is stored, so the table can't be
-- used to rebuild a working link.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.testimonial_invites (
  id             uuid primary key default gen_random_uuid(),
  token_hash     text not null unique,
  client_label   text not null check (char_length(client_label) between 1 and 120),
  created_at     timestamptz not null default now(),
  expires_at     timestamptz not null default now() + interval '30 days',
  used_at        timestamptz,
  testimonial_id uuid references public.testimonials (id) on delete set null
);

-- Admin-only table: the website never touches it directly, only through the two functions below.
alter table public.testimonial_invites enable row level security;
revoke all on public.testimonial_invites from anon, authenticated;
grant select, insert, update, delete on public.testimonial_invites to service_role;

-- Who an invite is for, or null if the link is unknown, used or expired. Lets the
-- form greet the client and refuse dead links before they type anything.
create or replace function public.testimonial_invite_label(token text)
returns text
language sql
stable
security definer
set search_path = public, extensions
as $$
  select client_label
  from public.testimonial_invites
  where token_hash = encode(digest(token, 'sha256'), 'hex')
    and used_at is null
    and expires_at > now();
$$;

-- Saves a testimonial (unpublished) and uses up the invite, in one transaction.
-- Returns false for an unknown, used or expired link.
create or replace function public.submit_testimonial(
  token text, quote text, client_name text, role text, company text, rating integer
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  invite_id uuid;
  new_id uuid;
begin
  select id into invite_id
  from public.testimonial_invites
  where token_hash = encode(digest(token, 'sha256'), 'hex')
    and used_at is null
    and expires_at > now()
  for update;
  if invite_id is null then
    return false;
  end if;

  if char_length(trim(quote)) not between 10 and 1000
     or char_length(trim(client_name)) not between 1 and 120
     or char_length(trim(coalesce(role, ''))) > 120
     or char_length(trim(coalesce(company, ''))) > 120
     or rating not between 1 and 5 then
    raise exception 'invalid testimonial';
  end if;

  insert into public.testimonials (quote, client_name, role, company, rating, published)
  values (trim(quote), trim(client_name), trim(coalesce(role, '')), trim(coalesce(company, '')), rating, false)
  returning id into new_id;

  update public.testimonial_invites set used_at = now(), testimonial_id = new_id where id = invite_id;
  return true;
end;
$$;

revoke execute on function public.testimonial_invite_label(text) from public;
revoke execute on function public.submit_testimonial(text, text, text, text, text, integer) from public;
grant execute on function public.testimonial_invite_label(text) to anon, authenticated, service_role;
grant execute on function public.submit_testimonial(text, text, text, text, text, integer) to anon, authenticated, service_role;
