update public.site_content
set isi = jsonb_set(
  isi,
  '{foto_profil_keterangan}',
  to_jsonb('Foto: sekretariat dan ruang belajar PKBM Bintang'::text),
  true
)
where kunci = 'profil'
  and coalesce(isi->>'foto_profil_keterangan', '') like '[ISI DATA RESMI:%';
