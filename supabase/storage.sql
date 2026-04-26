-- =============================================================================
-- Storage bucket for redigerbare bilder på offentlige sider.
--
-- Kjør i Supabase SQL Editor. Idempotent.
--
-- Bucketet er offentlig (alle kan lese), men kun service-role kan skrive
-- (matcher samme sikkerhetsmodell som tabellene).
-- =============================================================================

insert into storage.buckets (id, name, public)
values ('site-assets', 'site-assets', true)
on conflict (id) do nothing;

-- Eksplisitt tillat public read (matcher bucket.public-flagget – redundant,
-- men sikrer det også når policies senere strammes inn).
drop policy if exists "Public read of site-assets" on storage.objects;
create policy "Public read of site-assets"
  on storage.objects for select
  using (bucket_id = 'site-assets');
