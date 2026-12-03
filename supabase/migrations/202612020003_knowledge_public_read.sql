-- Izinkan pembacaan publik (anon & authenticated) khusus entri basis pengetahuan yang telah disetujui pengurus.
-- Entri berstatus 'draf' tetap hanya dapat diakses oleh Admin.

drop policy if exists "knowledge_entries_public_read_approved" on public.knowledge_entries;
create policy "knowledge_entries_public_read_approved"
  on public.knowledge_entries for select
  to anon, authenticated
  using (status = 'disetujui' or public.is_admin());
