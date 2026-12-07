-- Plant Shop: Supabase Storage bucket and policies
-- Run after creating the schema. The bucket is public for storefront image reads.
-- Upload/manage files through the Supabase Dashboard Storage UI for now.
-- The frontend must use Storage URLs/paths only; local project backup media
-- must not be used as a fallback source.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'plant-shop-media',
  'plant-shop-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Public can view objects in this storefront bucket.
drop policy if exists "Public can view plant shop media" on storage.objects;
create policy "Public can view plant shop media"
on storage.objects for select to anon, authenticated
using (bucket_id = 'plant-shop-media');

-- Deliberately no anonymous/authenticated upload, update or delete policy.
-- Add a properly restricted admin workflow later if in-dashboard uploads
-- are not sufficient. Never expose the service_role key in browser code.
