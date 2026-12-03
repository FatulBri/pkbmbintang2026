-- Seed data resmi awal PKBM Bintang, Kabupaten Tangerang
-- Catatan: Program Paket C hanya peminatan IPS (tanpa IPA). Seluruh konten dapat diubah di panel admin.
-- Data yang belum tersedia menggunakan penanda jelas [ISI DATA RESMI]

-- 1. Programs (3 program resmi: Paket A, Paket B, Paket C IPS; Akreditasi B, Kurikulum Merdeka)
delete from public.programs where slug = 'paket-c-ipa';

insert into public.programs (slug, nama, jenjang, deskripsi, kurikulum, akreditasi, aktif, urutan)
values
  (
    'paket-a',
    'Paket A',
    'Setara SD / MI',
    'Program pendidikan kesetaraan tingkat dasar bagi warga belajar yang belum menyelesaikan atau tidak sempat menempuh pendidikan sekolah dasar. Pembelajaran mengacu pada Kurikulum Merdeka dengan pendampingan tutor PKBM Bintang di Kecamatan Tigaraksa.',
    'Kurikulum Merdeka',
    'B',
    true,
    1
  ),
  (
    'paket-b',
    'Paket B',
    'Setara SMP / MTs',
    'Program pendidikan kesetaraan tingkat menengah pertama untuk membekali warga belajar dengan kompetensi akademik dan keterampilan fungsional setara SMP menggunakan Kurikulum Merdeka.',
    'Kurikulum Merdeka',
    'B',
    true,
    2
  ),
  (
    'paket-c-ips',
    'Paket C IPS',
    'Setara SMA / MA (Peminatan IPS)',
    'Program pendidikan kesetaraan tingkat menengah atas dengan peminatan Ilmu Pengetahuan Sosial. Pembelajaran dirancang fleksibel bagi peserta didik reguler maupun yang sudah bekerja.',
    'Kurikulum Merdeka',
    'B',
    true,
    3
  )
on conflict (slug) do update set
  nama = excluded.nama,
  jenjang = excluded.jenjang,
  deskripsi = excluded.deskripsi,
  kurikulum = excluded.kurikulum,
  akreditasi = excluded.akreditasi,
  aktif = excluded.aktif,
  urutan = excluded.urutan;

-- 2. News (3 terbit + 1 draf)
insert into public.news (judul, slug, ringkasan, isi, gambar, gambar_keterangan, status, penulis_nama, tanggal_terbit)
values
  (
    'Informasi Pra-Pendaftaran Warga Belajar Baru PKBM Bintang',
    'informasi-pra-pendaftaran-warga-belajar-baru',
    'Calon peserta didik Paket A, Paket B, dan Paket C IPS kini dapat mengisi formulir pra-pendaftaran dari rumah sebelum verifikasi berkas dengan pengurus.',
    E'PKBM Bintang Kecamatan Tigaraksa membuka layanan pra-pendaftaran satu pintu melalui situs web resmi untuk program Paket A, Paket B, dan Paket C IPS.\n\nSetelah mengisi formulir pra-pendaftaran, calon peserta didik atau orang tua akan menerima nomor referensi dan dihubungi oleh pengurus untuk jadwal verifikasi berkas fisik di sekretariat.\n\nJadwal gelombang pendaftaran resmi: [ISI DATA RESMI: Tanggal buka dan tutup gelombang pendaftaran].',
    null,
    'Foto: pelayanan informasi pendaftaran di sekretariat PKBM Bintang',
    'terbit',
    'Pengurus PKBM Bintang',
    '2026-11-12T08:00:00Z'
  ),
  (
    'Penerapan Kurikulum Merdeka di PKBM Bintang Tigaraksa',
    'penerapan-kurikulum-merdeka-pkbm-bintang',
    'Pembelajaran kesetaraan Paket A, Paket B, dan Paket C IPS di PKBM Bintang mengacu pada Kurikulum Merdeka sesuai ketentuan pendidikan nonformal.',
    E'Di bawah naungan Yayasan Bina Insan Marif Tigaraksa, PKBM Bintang menyelenggarakan pembelajaran berbasis Kurikulum Merdeka bagi seluruh jenjang kesetaraan.\n\nPendekatan ini memberi ruang bagi tutor untuk menyesuaikan pembelajaran tatap muka dan tugas mandiri dengan kebutuhan warga belajar yang beragam, termasuk peserta didik yang bekerja.\n\nRincian jadwal kelas per program: [ISI DATA RESMI: Jadwal tatap muka dan tutorial mandiri].',
    null,
    'Foto: suasana belajar kelompok warga belajar Paket C IPS',
    'terbit',
    'Pengurus PKBM Bintang',
    '2026-11-05T08:00:00Z'
  ),
  (
    'Panduan Verifikasi Berkas untuk Calon Peserta Didik',
    'panduan-verifikasi-berkas-calon-peserta-didik',
    'Ringkasan langkah verifikasi dokumen resmi setelah calon peserta didik mengirimkan formulir pra-pendaftaran daring.',
    E'Formulir daring di situs web ini berfungsi sebagai pra-pendaftaran untuk mendata calon peserta didik dalam satu pintu.\n\nPada tahap berikutnya, pengurus akan menghubungi nomor WhatsApp yang didaftarkan untuk menjadwalkan pemeriksaan berkas asli di sekretariat PKBM Bintang.\n\nDaftar berkas resmi yang disiapkan: [ISI DATA RESMI: Daftar berkas seperti KK, akta lahir, dan ijazah terakhir].',
    null,
    'Foto: persiapan verifikasi administrasi warga belajar',
    'terbit',
    'Pengurus PKBM Bintang',
    '2026-10-28T08:00:00Z'
  ),
  (
    'Draf Pengumuman Jadwal Ujian Pendidikan Kesetaraan',
    'draf-pengumuman-jadwal-ujian-kesetaraan',
    'Catatan internal pengurus mengenai persiapan jadwal ujian kesetaraan tahun ajaran berjalan.',
    E'Dokumen draf internal ini belum diterbitkan untuk publik. Pengurus akan melengkapi tanggal resmi dari dinas terkait sebelum mengubah status menjadi terbit.\n\nJadwal resmi ujian: [ISI DATA RESMI: Jadwal ujian Paket A, B, dan C IPS].',
    null,
    'Foto: ruang kelas persiapan ujian kesetaraan',
    'draf',
    'Pengurus PKBM Bintang',
    null
  )
on conflict (slug) do update set
  judul = excluded.judul,
  ringkasan = excluded.ringkasan,
  isi = excluded.isi,
  gambar_keterangan = excluded.gambar_keterangan,
  status = excluded.status,
  tanggal_terbit = excluded.tanggal_terbit;

-- 3. Activities (3 kegiatan)
insert into public.activities (judul, slug, tanggal, lokasi, deskripsi, foto, foto_keterangan)
values
  (
    'Orientasi Awal Warga Belajar Baru',
    'orientasi-awal-warga-belajar-baru',
    '2026-11-18',
    '[ISI DATA RESMI: Alamat Sekretariat PKBM Bintang, Kec. Tigaraksa]',
    'Pertemuan perkenalan tutor, pengenalan tata tertib pembelajaran, serta penyampaian alur belajar Kurikulum Merdeka bagi warga belajar baru Paket A, Paket B, dan Paket C IPS.',
    null,
    'Foto: kegiatan orientasi warga belajar di PKBM Bintang'
  ),
  (
    'Bimbingan Pembelajaran Tatap Muka Akhir Pekan',
    'bimbingan-pembelajaran-tatap-muka-akhir-pekan',
    '2026-11-09',
    '[ISI DATA RESMI: Ruang Belajar PKBM Bintang, Kec. Tigaraksa]',
    'Sesi diskusi mata pelajaran inti dan pendampingan modul mandiri bagi warga belajar Paket B dan Paket C IPS bersama tutor PKBM Bintang.',
    null,
    'Foto: kegiatan belajar Paket C IPS bersama tutor'
  ),
  (
    'Sosialisasi Program Kesetaraan kepada Warga Tigaraksa',
    'sosialisasi-program-kesetaraan-tigaraksa',
    '2026-10-20',
    'Kecamatan Tigaraksa, Kabupaten Tangerang',
    'Penyampaian informasi layanan pendidikan kesetaraan PKBM Bintang dan pembukaan akses pendaftaran daring agar masyarakat memperoleh informasi resmi secara mudah.',
    null,
    'Foto: penyampaian informasi program kesetaraan di Tigaraksa'
  )
on conflict (slug) do update set
  judul = excluded.judul,
  tanggal = excluded.tanggal,
  lokasi = excluded.lokasi,
  deskripsi = excluded.deskripsi,
  foto_keterangan = excluded.foto_keterangan;

-- 4. Site Content (beranda, profil, kontak, info_pendaftaran — seluruhnya dapat diedit di admin)
insert into public.site_content (kunci, judul, isi)
values
  (
    'beranda',
    'Konten Beranda PKBM Bintang',
    jsonb_build_object(
      'judul_hero', 'Belajar Paket A, B, dan C IPS di Tigaraksa.',
      'subjudul_hero', 'Layanan pendidikan kesetaraan resmi di bawah Yayasan Bina Insan Marif Tigaraksa dengan Kurikulum Merdeka. Daftar dari rumah, pengurus kami menghubungi Anda.',
      'teks_tombol_utama', 'Daftar sekarang',
      'teks_tautan_wa', 'Tanya lewat WhatsApp',
      'foto_hero', null,
      'foto_hero_keterangan', 'Foto: kegiatan belajar di PKBM Bintang Tigaraksa',
      'judul_bagian_program', 'Pilihan Jenjang Pendidikan di PKBM Bintang',
      'judul_bagian_alur', 'Tiga Langkah Mudah Mendaftar'
    )
  ),
  (
    'profil',
    'Profil PKBM Bintang',
    jsonb_build_object(
      'nama_lembaga', 'PKBM Bintang',
      'npsn', 'P9996858',
      'yayasan', 'Yayasan Bina Insan Marif Tigaraksa',
      'kecamatan', 'Kecamatan Tigaraksa',
      'kabupaten', 'Kabupaten Tangerang',
      'provinsi', 'Banten',
      'kurikulum', 'Kurikulum Merdeka',
      'akreditasi', 'B',
      'izin_operasional', '[ISI DATA RESMI: Nomor Izin Operasional]',
      'tahun_berdiri', '[ISI DATA RESMI: Tahun Berdiri]',
      'foto_profil', null,
      'foto_profil_keterangan', 'Foto: sekretariat dan ruang belajar PKBM Bintang',
      'sejarah', 'PKBM Bintang adalah lembaga pendidikan nonformal di Kecamatan Tigaraksa, Kabupaten Tangerang, di bawah naungan Yayasan Bina Insan Marif Tigaraksa. Lembaga ini menyelenggarakan layanan pendidikan kesetaraan Paket A, Paket B, dan Paket C IPS bagi masyarakat yang membutuhkan akses pendidikan formal setara. [ISI DATA RESMI: Tambahan sejarah singkat resmi lembaga].',
      'visi', '[ISI DATA RESMI: Visi resmi PKBM Bintang]',
      'misi', jsonb_build_array(
        '[ISI DATA RESMI: Misi pertama PKBM Bintang]',
        '[ISI DATA RESMI: Misi kedua PKBM Bintang]',
        '[ISI DATA RESMI: Misi ketiga PKBM Bintang]'
      )
    )
  ),
  (
    'kontak',
    'Kontak dan Lokasi PKBM Bintang',
    jsonb_build_object(
      'alamat', '[ISI DATA RESMI: Alamat lengkap PKBM Bintang, Kecamatan Tigaraksa, Kabupaten Tangerang]',
      'nomor_whatsapp', '[ISI DATA RESMI: Nomor WhatsApp Pengurus]',
      'whatsapp_tautan', '6280000000000',
      'instagram', '[ISI DATA RESMI: @akun_instagram_pkbm_bintang]',
      'instagram_url', '',
      'jam_layanan', '[ISI DATA RESMI: Hari dan jam layanan sekretariat]',
      'peta_label', '[ISI DATA RESMI: Tautan Google Maps Lokasi PKBM Bintang]',
      'peta_url', ''
    )
  ),
  (
    'info_pendaftaran',
    'Informasi Pendaftaran Peserta Didik Baru',
    jsonb_build_object(
      'ringkasan', 'Pendaftaran di situs web ini merupakan tahap pra-pendaftaran satu pintu. Pengurus akan menghubungi nomor WhatsApp Anda untuk konfirmasi jadwal verifikasi berkas.',
      'jadwal_pendaftaran', '[ISI DATA RESMI: Jadwal gelombang pendaftaran dan jam tatap muka]',
      'syarat', jsonb_build_array(
        'Mengisi formulir pra-pendaftaran daring dengan data calon peserta dan orang tua/wali yang benar.',
        'Menyetujui penggunaan data untuk keperluan administrasi pendaftaran PKBM Bintang.',
        '[ISI DATA RESMI: Syarat dokumen fisik seperti fotokopi KK, akta kelahiran, dan ijazah/rapor terakhir].'
      ),
      'alur', jsonb_build_array(
        jsonb_build_object(
          'langkah', 1,
          'judul', 'Isi formulir pra-pendaftaran dari rumah',
          'deskripsi', 'Lengkapi data calon peserta didik, pilih program Paket A, Paket B, atau Paket C IPS, lalu catat nomor referensi Anda.'
        ),
        jsonb_build_object(
          'langkah', 2,
          'judul', 'Pengurus menghubungi lewat WhatsApp',
          'deskripsi', 'Pengurus PKBM Bintang meninjau data masuk dan menghubungi nomor WhatsApp yang Anda daftarkan untuk menjadwalkan pertemuan.'
        ),
        jsonb_build_object(
          'langkah', 3,
          'judul', 'Verifikasi berkas di sekretariat',
          'deskripsi', 'Calon peserta atau orang tua membawa berkas persyaratan resmi ke sekretariat PKBM Bintang di Tigaraksa untuk penetapan status terverifikasi.'
        )
      )
    )
  )
on conflict (kunci) do update set
  judul = excluded.judul,
  isi = excluded.isi;

-- 5. Knowledge Entries disetujui untuk uji (kategori: faq, jadwal, syarat_pendaftaran, kontak; TANPA kategori biaya)
insert into public.knowledge_entries (kategori, topik, isi, status)
values
  (
    'faq',
    'Program pendidikan yang tersedia di PKBM Bintang',
    'PKBM Bintang (NPSN P9996858) menyelenggarakan tiga program pendidikan kesetaraan berakreditasi B menggunakan Kurikulum Merdeka: Paket A (setara SD), Paket B (setara SMP), dan Paket C IPS (setara SMA peminatan IPS).',
    'disetujui'
  ),
  (
    'syarat_pendaftaran',
    'Cara dan syarat pra-pendaftaran daring',
    'Calon peserta didik mengisi formulir pra-pendaftaran di website resmi (nama calon peserta, tanggal lahir, program pilihan, nama orang tua/wali, nomor WhatsApp, alamat singkat, dan persetujuan penggunaan data). Setelah itu, pengurus menghubungi untuk verifikasi berkas fisik: [ISI DATA RESMI: Daftar berkas fisik].',
    'disetujui'
  ),
  (
    'jadwal',
    'Jadwal pendaftaran dan kegiatan belajar',
    'Pra-pendaftaran daring dapat diisi kapan saja melalui halaman Daftar. Untuk jadwal gelombang pendaftaran dan jadwal tatap muka per program: [ISI DATA RESMI: Jadwal resmi dari pengurus].',
    'disetujui'
  ),
  (
    'kontak',
    'Alamat dan kontak pengurus PKBM Bintang',
    'PKBM Bintang berada di bawah Yayasan Bina Insan Marif Tigaraksa, Kecamatan Tigaraksa, Kabupaten Tangerang. Alamat lengkap dan nomor WhatsApp pengurus: [ISI DATA RESMI: Alamat dan nomor WhatsApp pengurus].',
    'disetujui'
  ),
  (
    'faq',
    'Draf internal kebijakan pindah program',
    'Entri draf ini belum disetujui pengurus sehingga tidak boleh dipakai oleh chatbot.',
    'draf'
  );
