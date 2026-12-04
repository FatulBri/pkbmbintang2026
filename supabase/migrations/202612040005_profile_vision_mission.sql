update public.site_content
set isi = isi || jsonb_build_object(
  'sejarah', 'PKBM Bintang merupakan lembaga pendidikan nonformal resmi dan terakreditasi B yang menyediakan program kesetaraan Paket A, Paket B, dan Paket C IPS. Berdiri pada tahun 2020, PKBM Bintang berkomitmen memberikan kesempatan pendidikan yang setara bagi seluruh masyarakat. PKBM Bintang berada di Kecamatan Tigaraksa, Kabupaten Tangerang, di bawah naungan Yayasan Bina Insan Ma''rif Tigaraksa.',
  'tahun_berdiri', '2020',
  'visi', 'Terciptanya masyarakat yang cerdas, terampil, kreatif, disiplin, memiliki daya saing, serta berakhlak mulia.',
  'misi', jsonb_build_array(
    'Menyelenggarakan layanan pembelajaran berbasis kebutuhan masyarakat.',
    'Mengembangkan dan memfasilitasi usaha-usaha pembelajaran dan pemberdayaan masyarakat secara dinamis sesuai dengan kebutuhan masyarakat setempat.',
    'Meningkatkan kualitas pendidikan masyarakat agar memiliki daya saing melalui pendidikan nonformal.'
  )
)
where kunci = 'profil';

update public.knowledge_entries
set kategori = 'faq',
    isi = 'PKBM Bintang merupakan lembaga pendidikan nonformal resmi dan terakreditasi B yang menyediakan program kesetaraan Paket A, Paket B, dan Paket C IPS. Berdiri pada tahun 2020, PKBM Bintang berkomitmen memberikan kesempatan pendidikan yang setara bagi seluruh masyarakat. PKBM Bintang berada di Kecamatan Tigaraksa, Kabupaten Tangerang, di bawah naungan Yayasan Bina Insan Ma''rif Tigaraksa.

Visi: Terciptanya masyarakat yang cerdas, terampil, kreatif, disiplin, memiliki daya saing, serta berakhlak mulia.

Misi utama:
1. Menyelenggarakan layanan pembelajaran berbasis kebutuhan masyarakat.
2. Mengembangkan dan memfasilitasi usaha-usaha pembelajaran dan pemberdayaan masyarakat secara dinamis sesuai dengan kebutuhan masyarakat setempat.
3. Meningkatkan kualitas pendidikan masyarakat agar memiliki daya saing melalui pendidikan nonformal.',
    status = 'disetujui'
where topik = 'Tahun berdiri dan profil PKBM Bintang';

insert into public.knowledge_entries (kategori, topik, isi, status)
select
  'faq',
  'Tahun berdiri dan profil PKBM Bintang',
  'PKBM Bintang merupakan lembaga pendidikan nonformal resmi dan terakreditasi B yang menyediakan program kesetaraan Paket A, Paket B, dan Paket C IPS. Berdiri pada tahun 2020, PKBM Bintang berkomitmen memberikan kesempatan pendidikan yang setara bagi seluruh masyarakat. PKBM Bintang berada di Kecamatan Tigaraksa, Kabupaten Tangerang, di bawah naungan Yayasan Bina Insan Ma''rif Tigaraksa.

Visi: Terciptanya masyarakat yang cerdas, terampil, kreatif, disiplin, memiliki daya saing, serta berakhlak mulia.

Misi utama:
1. Menyelenggarakan layanan pembelajaran berbasis kebutuhan masyarakat.
2. Mengembangkan dan memfasilitasi usaha-usaha pembelajaran dan pemberdayaan masyarakat secara dinamis sesuai dengan kebutuhan masyarakat setempat.
3. Meningkatkan kualitas pendidikan masyarakat agar memiliki daya saing melalui pendidikan nonformal.',
  'disetujui'
where not exists (
  select 1
  from public.knowledge_entries
  where topik = 'Tahun berdiri dan profil PKBM Bintang'
);
