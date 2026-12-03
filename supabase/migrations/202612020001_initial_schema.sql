-- Skema Awal & Kebijakan Row Level Security (RLS)
-- Sistem Informasi Web PKBM Bintang, Kabupaten Tangerang

create extension if not exists "pgcrypto";

-- 1. Tabel profiles (pengguna admin dan tutor, terhubung ke auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null,
  peran text not null check (peran in ('admin', 'tutor')),
  aktif boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Tabel programs (dikelola dinamis oleh admin; default Paket A, B, C IPS)
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nama text not null,
  jenjang text not null,
  deskripsi text not null,
  kurikulum text not null default 'Kurikulum Merdeka',
  akreditasi text not null default 'B',
  aktif boolean not null default true,
  urutan integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Tabel news (status draf atau terbit)
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  slug text not null unique,
  ringkasan text not null default '',
  isi text not null,
  gambar text,
  gambar_keterangan text,
  status text not null default 'draf' check (status in ('draf', 'terbit')),
  penulis_id uuid references public.profiles(id) on delete set null,
  penulis_nama text not null default 'Pengurus PKBM Bintang',
  tanggal_terbit timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_news_status_tanggal
  on public.news (status, tanggal_terbit desc);

-- 4. Tabel activities (kegiatan PKBM Bintang)
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  slug text not null unique,
  tanggal date not null,
  lokasi text not null default 'PKBM Bintang, Kecamatan Tigaraksa',
  deskripsi text not null,
  foto text,
  foto_keterangan text,
  penulis_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_activities_tanggal
  on public.activities (tanggal desc);

-- 5. Tabel site_content (beranda, profil, kontak, info_pendaftaran - seluruhnya dapat diubah admin)
create table if not exists public.site_content (
  kunci text primary key check (kunci in ('beranda', 'profil', 'kontak', 'info_pendaftaran')),
  judul text not null,
  isi jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);

-- 6. Tabel registrations (pra-pendaftaran satu pintu; program mengikuti tabel programs)
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  nomor_referensi text not null unique,
  nama_calon text not null,
  tanggal_lahir date not null,
  program_id uuid references public.programs(id) on delete set null,
  program text not null check (length(trim(program)) >= 2),
  nama_wali text not null,
  no_whatsapp text not null,
  alamat text not null,
  persetujuan_data boolean not null default false check (persetujuan_data = true),
  status text not null default 'Baru' check (status in ('Baru', 'Dihubungi', 'Terverifikasi', 'Ditolak')),
  catatan_admin text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_registrations_status_created
  on public.registrations (status, created_at desc);

-- 7. Tabel knowledge_entries (basis pengetahuan chatbot; TANPA kategori biaya)
create table if not exists public.knowledge_entries (
  id uuid primary key default gen_random_uuid(),
  kategori text not null check (kategori in ('faq', 'jadwal', 'syarat_pendaftaran', 'kontak')),
  topik text not null,
  isi text not null,
  status text not null default 'draf' check (status in ('draf', 'disetujui')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_knowledge_status_kategori
  on public.knowledge_entries (status, kategori);

-- 8. Tabel chat_logs (log percakapan anonim TANPA data identitas)
create table if not exists public.chat_logs (
  id uuid primary key default gen_random_uuid(),
  waktu timestamptz not null default now(),
  pertanyaan text not null,
  jenis_hasil text not null check (jenis_hasil in ('terjawab', 'fallback', 'biaya', 'galat'))
);

create index if not exists idx_chat_logs_waktu
  on public.chat_logs (waktu desc);

-- Trigger pembaruan updated_at otomatis
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_programs_updated_at on public.programs;
create trigger trg_programs_updated_at before update on public.programs
  for each row execute function public.set_updated_at();

drop trigger if exists trg_news_updated_at on public.news;
create trigger trg_news_updated_at before update on public.news
  for each row execute function public.set_updated_at();

drop trigger if exists trg_activities_updated_at on public.activities;
create trigger trg_activities_updated_at before update on public.activities
  for each row execute function public.set_updated_at();

drop trigger if exists trg_site_content_updated_at on public.site_content;
create trigger trg_site_content_updated_at before update on public.site_content
  for each row execute function public.set_updated_at();

drop trigger if exists trg_registrations_updated_at on public.registrations;
create trigger trg_registrations_updated_at before update on public.registrations
  for each row execute function public.set_updated_at();

drop trigger if exists trg_knowledge_entries_updated_at on public.knowledge_entries;
create trigger trg_knowledge_entries_updated_at before update on public.knowledge_entries
  for each row execute function public.set_updated_at();

-- Fungsi bantu peran untuk RLS (aman dari rekursi RLS)
create or replace function public.current_active_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select peran
  from public.profiles
  where id = auth.uid()
    and aktif = true
  limit 1;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_active_role() = 'admin', false);
$$;

create or replace function public.is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_active_role() in ('admin', 'tutor'), false);
$$;

-- Aktifkan RLS di seluruh tabel
alter table public.profiles enable row level security;
alter table public.programs enable row level security;
alter table public.news enable row level security;
alter table public.activities enable row level security;
alter table public.site_content enable row level security;
alter table public.registrations enable row level security;
alter table public.knowledge_entries enable row level security;
alter table public.chat_logs enable row level security;

-- Kebijakan RLS: profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_admin_insert" on public.profiles;
create policy "profiles_admin_insert"
  on public.profiles for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update"
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "profiles_admin_delete" on public.profiles;
create policy "profiles_admin_delete"
  on public.profiles for delete
  to authenticated
  using (public.is_admin());

-- Kebijakan RLS: programs (publik baca aktif, admin kelola penuh)
drop policy if exists "programs_public_read" on public.programs;
create policy "programs_public_read"
  on public.programs for select
  to anon, authenticated
  using (aktif = true or public.is_admin());

drop policy if exists "programs_admin_write" on public.programs;
create policy "programs_admin_write"
  on public.programs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Kebijakan RLS: news (publik hanya baca terbit, admin & tutor kelola penuh)
drop policy if exists "news_public_read_published" on public.news;
create policy "news_public_read_published"
  on public.news for select
  to anon, authenticated
  using (status = 'terbit' or public.is_active_staff());

drop policy if exists "news_staff_insert" on public.news;
create policy "news_staff_insert"
  on public.news for insert
  to authenticated
  with check (public.is_active_staff());

drop policy if exists "news_staff_update" on public.news;
create policy "news_staff_update"
  on public.news for update
  to authenticated
  using (public.is_active_staff())
  with check (public.is_active_staff());

drop policy if exists "news_staff_delete" on public.news;
create policy "news_staff_delete"
  on public.news for delete
  to authenticated
  using (public.is_active_staff());

-- Kebijakan RLS: activities (publik baca, admin & tutor kelola penuh)
drop policy if exists "activities_public_read" on public.activities;
create policy "activities_public_read"
  on public.activities for select
  to anon, authenticated
  using (true);

drop policy if exists "activities_staff_insert" on public.activities;
create policy "activities_staff_insert"
  on public.activities for insert
  to authenticated
  with check (public.is_active_staff());

drop policy if exists "activities_staff_update" on public.activities;
create policy "activities_staff_update"
  on public.activities for update
  to authenticated
  using (public.is_active_staff())
  with check (public.is_active_staff());

drop policy if exists "activities_staff_delete" on public.activities;
create policy "activities_staff_delete"
  on public.activities for delete
  to authenticated
  using (public.is_active_staff());

-- Kebijakan RLS: site_content (publik baca, hanya admin ubah)
drop policy if exists "site_content_public_read" on public.site_content;
create policy "site_content_public_read"
  on public.site_content for select
  to anon, authenticated
  using (true);

drop policy if exists "site_content_admin_write" on public.site_content;
create policy "site_content_admin_write"
  on public.site_content for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Kebijakan RLS: registrations (publik hanya INSERT status Baru, admin baca & ubah)
drop policy if exists "registrations_public_insert" on public.registrations;
create policy "registrations_public_insert"
  on public.registrations for insert
  to anon, authenticated
  with check (
    status = 'Baru'
    and persetujuan_data = true
    and length(trim(nama_calon)) >= 2
    and length(trim(nomor_referensi)) >= 6
  );

drop policy if exists "registrations_admin_select" on public.registrations;
create policy "registrations_admin_select"
  on public.registrations for select
  to authenticated
  using (public.is_admin());

drop policy if exists "registrations_admin_update" on public.registrations;
create policy "registrations_admin_update"
  on public.registrations for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "registrations_admin_delete" on public.registrations;
create policy "registrations_admin_delete"
  on public.registrations for delete
  to authenticated
  using (public.is_admin());

-- Kebijakan RLS: knowledge_entries (hanya admin)
drop policy if exists "knowledge_entries_admin_only" on public.knowledge_entries;
create policy "knowledge_entries_admin_only"
  on public.knowledge_entries for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Kebijakan RLS: chat_logs (hanya admin)
drop policy if exists "chat_logs_admin_only" on public.chat_logs;
create policy "chat_logs_admin_only"
  on public.chat_logs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Storage bucket untuk foto berita, kegiatan, dan konten situs
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "media_staff_insert" on storage.objects;
create policy "media_staff_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and public.is_active_staff());

drop policy if exists "media_staff_update" on storage.objects;
create policy "media_staff_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and public.is_active_staff());

drop policy if exists "media_staff_delete" on storage.objects;
create policy "media_staff_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and public.is_active_staff());
