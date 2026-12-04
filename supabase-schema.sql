-- 8BIT LOVE QUEST 사진 공유용 Supabase 설정
-- Supabase SQL Editor에서 한 번 실행하세요.

create table if not exists public.shared_photos (
  id uuid primary key default gen_random_uuid(),
  mode text not null check (mode in ('gallery', 'guest')),
  folder_name text not null,
  original_name text not null,
  storage_path text not null unique,
  public_url text not null,
  created_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select, insert on table public.shared_photos to anon, authenticated;

alter table public.shared_photos enable row level security;

drop policy if exists "Anyone can read shared photos" on public.shared_photos;
create policy "Anyone can read shared photos"
  on public.shared_photos for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can add shared photos" on public.shared_photos;
create policy "Anyone can add shared photos"
  on public.shared_photos for insert
  to anon, authenticated
  with check (
    length(folder_name) between 1 and 80
    and mode = 'guest'
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wedding-photos', 'wedding-photos', true, 10485760, array['image/*'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can upload guest photos" on storage.objects;
create policy "Anyone can upload guest photos"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'wedding-photos'
    and (storage.foldername(name))[1] = 'guest'
  );

drop policy if exists "Anyone can view wedding photos" on storage.objects;
drop policy if exists "Anyone can list gallery photos" on storage.objects;
create policy "Anyone can list gallery photos"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'wedding-photos'
    and (storage.foldername(name))[1] = 'gallery'
  );

drop policy if exists "Anyone can list guest photos" on storage.objects;
create policy "Anyone can list guest photos"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'wedding-photos'
    and (storage.foldername(name))[1] = 'guest'
  );
