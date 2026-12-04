-- Apply the verified PKBM Bintang details without overwriting values already
-- maintained by an administrator.
update public.site_content
set isi = isi || jsonb_build_object(
  'yayasan', case
    when isi->>'yayasan' = 'Yayasan Bina Insan Marif Tigaraksa'
      then 'Yayasan Bina Insan Ma''rif Tigaraksa'
    else coalesce(isi->>'yayasan', 'Yayasan Bina Insan Ma''rif Tigaraksa')
  end,
  'izin_operasional', case
    when coalesce(isi->>'izin_operasional', '') like '[ISI DATA RESMI:%'
      then '400.3.2/Kep.502/I/Disdik/2024 (TMT 29 Januari 2024)'
    else coalesce(isi->>'izin_operasional', '400.3.2/Kep.502/I/Disdik/2024 (TMT 29 Januari 2024)')
  end,
  'tahun_berdiri', case
    when coalesce(isi->>'tahun_berdiri', '') like '[ISI DATA RESMI:%'
      then 'Belum tersedia'
    else coalesce(isi->>'tahun_berdiri', 'Belum tersedia')
  end,
  'ketua', coalesce(nullif(isi->>'ketua', ''), 'Toto Heryanto, S.M.'),
  'status_lembaga', coalesce(nullif(isi->>'status_lembaga', ''), 'Swasta'),
  'sejarah', case
    when position('[ISI DATA RESMI:' in coalesce(isi->>'sejarah', '')) > 0
      then 'PKBM Bintang adalah lembaga pendidikan kesetaraan swasta di Kecamatan Tigaraksa, Kabupaten Tangerang, yang berada di bawah naungan Yayasan Bina Insan Ma''rif Tigaraksa.'
    else coalesce(isi->>'sejarah', 'PKBM Bintang adalah lembaga pendidikan kesetaraan swasta di Kecamatan Tigaraksa, Kabupaten Tangerang, yang berada di bawah naungan Yayasan Bina Insan Ma''rif Tigaraksa.')
  end,
  'visi', case
    when coalesce(isi->>'visi', '') like '[ISI DATA RESMI:%'
      then 'Informasi visi resmi belum tersedia.'
    else coalesce(isi->>'visi', 'Informasi visi resmi belum tersedia.')
  end,
  'misi', case
    when coalesce((isi->'misi')::text, '') like '%[ISI DATA RESMI:%'
      then jsonb_build_array('Informasi misi resmi belum tersedia.')
    else coalesce(isi->'misi', jsonb_build_array('Informasi misi resmi belum tersedia.'))
  end
)
where kunci = 'profil';

update public.site_content
set isi = isi || jsonb_build_object(
  'alamat', case
    when coalesce(isi->>'alamat', '') like '[ISI DATA RESMI:%'
      then 'Jl. Aria Jaya Santika, Kp. Pasirnangka RT 004/RW 002, Desa Pasirnangka, Kecamatan Tigaraksa, Kabupaten Tangerang, Banten'
    else coalesce(isi->>'alamat', 'Jl. Aria Jaya Santika, Kp. Pasirnangka RT 004/RW 002, Desa Pasirnangka, Kecamatan Tigaraksa, Kabupaten Tangerang, Banten')
  end,
  'email', coalesce(nullif(isi->>'email', ''), 'pkbmbintang2020@gmail.com'),
  'nomor_whatsapp', case
    when coalesce(isi->>'nomor_whatsapp', '') like '[ISI DATA RESMI:%' then ''
    else coalesce(isi->>'nomor_whatsapp', '')
  end,
  'whatsapp_tautan', case
    when coalesce(isi->>'whatsapp_tautan', '') in ('6280000000000', '')
      or coalesce(isi->>'whatsapp_tautan', '') like '[ISI DATA RESMI:%'
      then ''
    else isi->>'whatsapp_tautan'
  end,
  'instagram', case
    when coalesce(isi->>'instagram', '') like '[ISI DATA RESMI:%'
      then '@pkbm_bintang'
    else coalesce(isi->>'instagram', '@pkbm_bintang')
  end,
  'instagram_url', case
    when coalesce(isi->>'instagram_url', '') = ''
      or coalesce(isi->>'instagram_url', '') like '[ISI DATA RESMI:%'
      then 'https://www.instagram.com/pkbmbintang.tigaraksa/'
    else isi->>'instagram_url'
  end,
  'tiktok', coalesce(nullif(isi->>'tiktok', ''), '@pkbm.bintang'),
  'tiktok_url', case
    when coalesce(isi->>'tiktok_url', '') = ''
      or coalesce(isi->>'tiktok_url', '') like '[ISI DATA RESMI:%'
      then 'https://www.tiktok.com/@pkbm.bintang'
    else isi->>'tiktok_url'
  end,
  'jam_layanan', case
    when coalesce(isi->>'jam_layanan', '') like '[ISI DATA RESMI:%'
      then 'Jam layanan sekretariat belum diinformasikan. Silakan hubungi melalui email atau Instagram untuk membuat janji kunjungan.'
    else coalesce(isi->>'jam_layanan', 'Jam layanan sekretariat belum diinformasikan. Silakan hubungi melalui email atau Instagram untuk membuat janji kunjungan.')
  end,
  'peta_label', case
    when coalesce(isi->>'peta_label', '') like '[ISI DATA RESMI:%'
      then 'Cari alamat sekretariat di Google Maps'
    else coalesce(isi->>'peta_label', 'Cari alamat sekretariat di Google Maps')
  end,
  'peta_url', case
    when coalesce(isi->>'peta_url', '') = ''
      or coalesce(isi->>'peta_url', '') like '[ISI DATA RESMI:%'
      then 'https://www.google.com/maps/search/?api=1&query=Jl.%20Aria%20Jaya%20Santika%2C%20Kp.%20Pasirnangka%20RT%20004%2FRW%20002%2C%20Desa%20Pasirnangka%2C%20Kecamatan%20Tigaraksa%2C%20Kabupaten%20Tangerang%2C%20Banten'
    else isi->>'peta_url'
  end
)
where kunci = 'kontak';

update public.site_content
set isi = isi || jsonb_build_object(
  'jadwal_pendaftaran', case
    when coalesce(isi->>'jadwal_pendaftaran', '') like '[ISI DATA RESMI:%'
      then 'Pra-pendaftaran dapat diajukan melalui situs ini. Jadwal verifikasi berkas dan pembelajaran akan dikonfirmasi oleh pengurus setelah pendaftar dihubungi.'
    else coalesce(isi->>'jadwal_pendaftaran', 'Pra-pendaftaran dapat diajukan melalui situs ini. Jadwal verifikasi berkas dan pembelajaran akan dikonfirmasi oleh pengurus setelah pendaftar dihubungi.')
  end,
  'syarat', case
    when coalesce((isi->'syarat')::text, '') like '%[ISI DATA RESMI:%'
      then jsonb_build_array(
        'Isi formulir pra-pendaftaran daring dengan data calon peserta dan orang tua/wali yang benar.',
        'Setujui penggunaan data untuk keperluan administrasi pendaftaran PKBM Bintang.',
        'Sebagai persiapan, calon peserta dapat menyiapkan Kartu Keluarga, akta kelahiran, serta ijazah atau rapor terakhir. Konfirmasikan daftar dokumen akhir kepada pengurus karena kebutuhan dapat berbeda menurut jenjang.'
      )
    else coalesce(isi->'syarat', '[]'::jsonb)
  end
)
where kunci = 'info_pendaftaran';

update public.site_content
set isi = jsonb_set(
  isi,
  '{subjudul_hero}',
  to_jsonb(replace(
    isi->>'subjudul_hero',
    'Yayasan Bina Insan Marif Tigaraksa',
    'Yayasan Bina Insan Ma''rif Tigaraksa'
  )),
  true
)
where kunci = 'beranda'
  and coalesce(isi->>'subjudul_hero', '') like '%Yayasan Bina Insan Marif Tigaraksa%';

update public.activities
set lokasi = 'PKBM Bintang, Kp. Pasirnangka, Desa Pasirnangka, Kecamatan Tigaraksa'
where lokasi like '[ISI DATA RESMI:%';

update public.news
set isi = replace(
  isi,
  'Jadwal gelombang pendaftaran resmi: [ISI DATA RESMI: Tanggal buka dan tutup gelombang pendaftaran].',
  'Jadwal verifikasi berkas dan pembelajaran akan dikonfirmasi oleh pengurus setelah pendaftar dihubungi.'
)
where slug = 'informasi-pra-pendaftaran-warga-belajar-baru';

update public.news
set isi = replace(
  replace(
    isi,
    'Yayasan Bina Insan Marif Tigaraksa',
    'Yayasan Bina Insan Ma''rif Tigaraksa'
  ),
  'Rincian jadwal kelas per program: [ISI DATA RESMI: Jadwal tatap muka dan tutorial mandiri].',
  'Jadwal kelas dikonfirmasi oleh pengurus.'
)
where slug = 'penerapan-kurikulum-merdeka-pkbm-bintang';

update public.news
set isi = replace(
  replace(
    isi,
    'nomor WhatsApp yang didaftarkan',
    'nomor yang didaftarkan'
  ),
  'Daftar berkas resmi yang disiapkan: [ISI DATA RESMI: Daftar berkas seperti KK, akta lahir, dan ijazah terakhir].',
  'Sebagai persiapan, calon peserta dapat menyiapkan Kartu Keluarga, akta kelahiran, serta ijazah atau rapor terakhir. Konfirmasikan daftar dokumen akhir kepada pengurus karena kebutuhan dapat berbeda menurut jenjang.'
)
where slug = 'panduan-verifikasi-berkas-calon-peserta-didik';

update public.knowledge_entries
set isi = 'Calon peserta didik mengisi formulir pra-pendaftaran di website resmi, lalu pengurus menghubungi untuk verifikasi berkas fisik. Sebagai persiapan verifikasi, siapkan Kartu Keluarga, akta kelahiran, serta ijazah atau rapor terakhir; pengurus akan mengonfirmasi daftar dokumen akhir sesuai jenjang.'
where topik = 'Cara dan syarat pra-pendaftaran daring'
  and position('[ISI DATA RESMI:' in isi) > 0;

update public.knowledge_entries
set isi = 'Pra-pendaftaran dapat diajukan melalui situs ini. Jadwal verifikasi berkas dan pembelajaran akan dikonfirmasi oleh pengurus setelah pendaftar dihubungi.'
where topik = 'Jadwal pendaftaran dan kegiatan belajar'
  and position('[ISI DATA RESMI:' in isi) > 0;

update public.knowledge_entries
set isi = 'PKBM Bintang berada di bawah Yayasan Bina Insan Ma''rif Tigaraksa. Alamat sekretariat: Jl. Aria Jaya Santika, Kp. Pasirnangka RT 004/RW 002, Desa Pasirnangka, Kecamatan Tigaraksa, Kabupaten Tangerang, Banten. Email: pkbmbintang2020@gmail.com. Instagram: @pkbm_bintang (https://www.instagram.com/pkbmbintang.tigaraksa/). TikTok: @pkbm.bintang (https://www.tiktok.com/@pkbm.bintang).'
where topik = 'Alamat dan kontak pengurus PKBM Bintang'
  and position('[ISI DATA RESMI:' in isi) > 0;
