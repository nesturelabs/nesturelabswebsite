-- Images uploaded from the admin (project shots, blog covers, testimonial
-- avatars). Public, so the website can show them by URL with no key.
--
-- Deliberately no policies on storage.objects: uploads only ever happen from
-- admin server code with the secret key, which bypasses RLS, so the website's
-- publishable key has no way to write here. Public buckets serve reads by URL
-- without needing a select policy.
--
-- SVG is left out of the allowlist on purpose: it can carry script, and a
-- public bucket would serve it from our own Supabase domain.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
