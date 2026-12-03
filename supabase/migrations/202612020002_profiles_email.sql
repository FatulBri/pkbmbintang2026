-- Tambah kolom email pada tabel profiles agar daftar akun tutor menampilkan email secara langsung
alter table public.profiles
  add column if not exists email text;

create index if not exists idx_profiles_peran_aktif
  on public.profiles (peran, aktif);
