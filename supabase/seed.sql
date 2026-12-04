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
    E'PKBM Bintang Kecamatan Tigaraksa membuka layanan pra-pendaftaran satu pintu melalui situs web resmi untuk program Paket A, Paket B, dan Paket C IPS.\n\nSetelah mengisi formulir pra-pendaftaran, calon peserta didik atau orang tua akan menerima nomor referensi. Jadwal verifikasi berkas dan pembelajaran akan dikonfirmasi oleh pengurus setelah pendaftar dihubungi.',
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
    E'Di bawah naungan Yayasan Bina Insan Ma''rif Tigaraksa, PKBM Bintang menyelenggarakan pembelajaran berbasis Kurikulum Merdeka bagi seluruh jenjang kesetaraan.\n\nPendekatan ini memberi ruang bagi tutor untuk menyesuaikan pembelajaran tatap muka dan tugas mandiri dengan kebutuhan warga belajar yang beragam, termasuk peserta didik yang bekerja. Jadwal kelas dikonfirmasi oleh pengurus.',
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
    E'Formulir daring di situs web ini berfungsi sebagai pra-pendaftaran untuk mendata calon peserta didik dalam satu pintu.\n\nPada tahap berikutnya, pengurus akan menghubungi nomor yang didaftarkan untuk menjadwalkan pemeriksaan berkas di sekretariat PKBM Bintang.\n\nSebagai persiapan, calon peserta dapat menyiapkan Kartu Keluarga, akta kelahiran, serta ijazah atau rapor terakhir. Konfirmasikan daftar dokumen akhir kepada pengurus karena kebutuhan dapat berbeda menurut jenjang.',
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
    'PKBM Bintang, Kp. Pasirnangka, Desa Pasirnangka, Kecamatan Tigaraksa',
    'Pertemuan perkenalan tutor, pengenalan tata tertib pembelajaran, serta penyampaian alur belajar Kurikulum Merdeka bagi warga belajar baru Paket A, Paket B, dan Paket C IPS.',
    null,
    'Foto: kegiatan orientasi warga belajar di PKBM Bintang'
  ),
  (
    'Bimbingan Pembelajaran Tatap Muka Akhir Pekan',
    'bimbingan-pembelajaran-tatap-muka-akhir-pekan',
    '2026-11-09',
    'PKBM Bintang, Kp. Pasirnangka, Desa Pasirnangka, Kecamatan Tigaraksa',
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
      'subjudul_hero', 'Layanan pendidikan kesetaraan resmi di bawah Yayasan Bina Insan Ma''rif Tigaraksa dengan Kurikulum Merdeka. Daftar dari rumah, pengurus kami menghubungi Anda.',
      'teks_tombol_utama', 'Daftar sekarang',
      'teks_tautan_wa', 'Hubungi pengurus',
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
      'yayasan', 'Yayasan Bina Insan Ma''rif Tigaraksa',
      'kecamatan', 'Kecamatan Tigaraksa',
      'kabupaten', 'Kabupaten Tangerang',
      'provinsi', 'Banten',
      'status_lembaga', 'Swasta',
      'kurikulum', 'Kurikulum Merdeka',
      'akreditasi', 'B',
      'izin_operasional', '400.3.2/Kep.502/I/Disdik/2024 (TMT 29 Januari 2024)',
      'tahun_berdiri', '2020',
      'ketua', 'Toto Heryanto, S.M.',
      'foto_profil', null,
      'foto_profil_keterangan', 'Foto: sekretariat dan ruang belajar PKBM Bintang',
      'sejarah', 'PKBM Bintang merupakan lembaga pendidikan nonformal resmi dan terakreditasi B yang menyediakan program kesetaraan Paket A, Paket B, dan Paket C IPS. Berdiri pada tahun 2020, PKBM Bintang berkomitmen memberikan kesempatan pendidikan yang setara bagi seluruh masyarakat. PKBM Bintang berada di Kecamatan Tigaraksa, Kabupaten Tangerang, di bawah naungan Yayasan Bina Insan Ma''rif Tigaraksa.',
      'visi', 'Terciptanya masyarakat yang cerdas, terampil, kreatif, disiplin, memiliki daya saing, serta berakhlak mulia.',
      'misi', jsonb_build_array(
        'Menyelenggarakan layanan pembelajaran berbasis kebutuhan masyarakat.',
        'Mengembangkan dan memfasilitasi usaha-usaha pembelajaran dan pemberdayaan masyarakat secara dinamis sesuai dengan kebutuhan masyarakat setempat.',
        'Meningkatkan kualitas pendidikan masyarakat agar memiliki daya saing melalui pendidikan nonformal.'
      )
    )
  ),
  (
    'kontak',
    'Kontak dan Lokasi PKBM Bintang',
    jsonb_build_object(
      'alamat', 'Jl. Aria Jaya Santika, Kp. Pasirnangka RT 004/RW 002, Desa Pasirnangka, Kecamatan Tigaraksa, Kabupaten Tangerang, Banten',
      'email', 'pkbmbintang2020@gmail.com',
      'nomor_whatsapp', '',
      'whatsapp_tautan', '',
      'instagram', '@pkbm_bintang',
      'instagram_url', 'https://www.instagram.com/pkbmbintang.tigaraksa/',
      'tiktok', '@pkbm.bintang',
      'tiktok_url', 'https://www.tiktok.com/@pkbm.bintang',
      'jam_layanan', 'Jam layanan sekretariat belum diinformasikan. Silakan hubungi melalui email atau Instagram untuk membuat janji kunjungan.',
      'peta_label', 'Cari alamat sekretariat di Google Maps',
      'peta_url', 'https://maps.app.goo.gl/8GUhr7LUPTKa39DP7'
    )
  ),
  (
    'info_pendaftaran',
    'Informasi Pendaftaran Peserta Didik Baru',
    jsonb_build_object(
      'ringkasan', 'Pendaftaran di situs web ini merupakan tahap pra-pendaftaran satu pintu. Pengurus akan menghubungi Anda untuk konfirmasi jadwal verifikasi berkas.',
      'jadwal_pendaftaran', 'Pra-pendaftaran dapat diajukan melalui situs ini. Jadwal verifikasi berkas dan pembelajaran akan dikonfirmasi oleh pengurus setelah pendaftar dihubungi.',
      'syarat', jsonb_build_array(
        'Mengisi formulir pra-pendaftaran daring dengan data calon peserta dan orang tua/wali yang benar.',
        'Menyetujui penggunaan data untuk keperluan administrasi pendaftaran PKBM Bintang.',
        'Sebagai persiapan, calon peserta dapat menyiapkan Kartu Keluarga, akta kelahiran, serta ijazah atau rapor terakhir. Konfirmasikan daftar dokumen akhir kepada pengurus karena kebutuhan dapat berbeda menurut jenjang.'
      ),
      'alur', jsonb_build_array(
        jsonb_build_object(
          'langkah', 1,
          'judul', 'Isi formulir pra-pendaftaran dari rumah',
          'deskripsi', 'Lengkapi data calon peserta didik, pilih program Paket A, Paket B, atau Paket C IPS, lalu catat nomor referensi Anda.'
        ),
        jsonb_build_object(
          'langkah', 2,
          'judul', 'Pengurus menghubungi pendaftar',
          'deskripsi', 'Pengurus PKBM Bintang meninjau data masuk dan menghubungi nomor yang Anda daftarkan untuk menjadwalkan pertemuan.'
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
    'Calon peserta didik mengisi formulir pra-pendaftaran di website resmi (nama calon peserta, tanggal lahir, program pilihan, nama orang tua/wali, nomor WhatsApp, alamat singkat, dan persetujuan penggunaan data). Sebagai persiapan verifikasi, siapkan Kartu Keluarga, akta kelahiran, serta ijazah atau rapor terakhir; pengurus akan mengonfirmasi daftar dokumen akhir sesuai jenjang.',
    'disetujui'
  ),
  (
    'jadwal',
    'Jadwal pendaftaran dan kegiatan belajar',
    'Pra-pendaftaran dapat diajukan melalui situs ini. Jadwal verifikasi berkas dan pembelajaran akan dikonfirmasi oleh pengurus setelah pendaftar dihubungi.',
    'disetujui'
  ),
  (
    'kontak',
    'Alamat dan kontak pengurus PKBM Bintang',
    'PKBM Bintang berada di bawah Yayasan Bina Insan Ma''rif Tigaraksa. Alamat sekretariat: Jl. Aria Jaya Santika, Kp. Pasirnangka RT 004/RW 002, Desa Pasirnangka, Kecamatan Tigaraksa, Kabupaten Tangerang, Banten. Email: pkbmbintang2020@gmail.com. Instagram: @pkbm_bintang (https://www.instagram.com/pkbmbintang.tigaraksa/). TikTok: @pkbm.bintang (https://www.tiktok.com/@pkbm.bintang).',
    'disetujui'
  ),
  (
    'faq',
    'Tahun berdiri dan profil PKBM Bintang',
    'PKBM Bintang merupakan lembaga pendidikan nonformal resmi dan terakreditasi B yang menyediakan program kesetaraan Paket A, Paket B, dan Paket C IPS. Berdiri pada tahun 2020, PKBM Bintang berkomitmen memberikan kesempatan pendidikan yang setara bagi seluruh masyarakat. PKBM Bintang berada di Kecamatan Tigaraksa, Kabupaten Tangerang, di bawah naungan Yayasan Bina Insan Ma''rif Tigaraksa.\n\nVisi: Terciptanya masyarakat yang cerdas, terampil, kreatif, disiplin, memiliki daya saing, serta berakhlak mulia.\n\nMisi utama:\n1. Menyelenggarakan layanan pembelajaran berbasis kebutuhan masyarakat.\n2. Mengembangkan dan memfasilitasi usaha-usaha pembelajaran dan pemberdayaan masyarakat secara dinamis sesuai dengan kebutuhan masyarakat setempat.\n3. Meningkatkan kualitas pendidikan masyarakat agar memiliki daya saing melalui pendidikan nonformal.',
    'disetujui'
  ),
  (
    'faq',
    'Draf internal kebijakan pindah program',
    'Entri draf ini belum disetujui pengurus sehingga tidak boleh dipakai oleh chatbot.',
    'draf'
  );
