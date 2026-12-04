update public.site_content
set isi = isi || jsonb_build_object('tahun_berdiri', '2020')
where kunci = 'profil';

update public.knowledge_entries
set kategori = 'faq',
    isi = 'PKBM Bintang berdiri pada tahun 2020. PKBM Bintang adalah lembaga pendidikan kesetaraan swasta di Kecamatan Tigaraksa, Kabupaten Tangerang, yang berada di bawah naungan Yayasan Bina Insan Ma''rif Tigaraksa.',
    status = 'disetujui'
where topik = 'Tahun berdiri dan profil PKBM Bintang';

insert into public.knowledge_entries (kategori, topik, isi, status)
select
  'faq',
  'Tahun berdiri dan profil PKBM Bintang',
  'PKBM Bintang berdiri pada tahun 2020. PKBM Bintang adalah lembaga pendidikan kesetaraan swasta di Kecamatan Tigaraksa, Kabupaten Tangerang, yang berada di bawah naungan Yayasan Bina Insan Ma''rif Tigaraksa.',
  'disetujui'
where not exists (
  select 1
  from public.knowledge_entries
  where topik = 'Tahun berdiri dan profil PKBM Bintang'
);
