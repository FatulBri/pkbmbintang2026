import type {
  ActivityItem,
  KnowledgeEntry,
  NewsItem,
  Program,
  SiteContentBeranda,
  SiteContentInfoPendaftaran,
  SiteContentKontak,
  SiteContentProfil,
} from '@/lib/types';

export const SEED_PROGRAMS: Program[] = [
  {
    id: 'prog-paket-a',
    slug: 'paket-a',
    nama: 'Paket A',
    jenjang: 'Setara SD / MI',
    deskripsi:
      'Program pendidikan kesetaraan tingkat dasar bagi warga belajar yang belum menyelesaikan atau tidak sempat menempuh pendidikan sekolah dasar. Pembelajaran mengacu pada Kurikulum Merdeka dengan pendampingan tutor PKBM Bintang di Kecamatan Tigaraksa.',
    kurikulum: 'Kurikulum Merdeka',
    akreditasi: 'B',
    aktif: true,
    urutan: 1,
  },
  {
    id: 'prog-paket-b',
    slug: 'paket-b',
    nama: 'Paket B',
    jenjang: 'Setara SMP / MTs',
    deskripsi:
      'Program pendidikan kesetaraan tingkat menengah pertama untuk membekali warga belajar dengan kompetensi akademik dan keterampilan fungsional setara SMP menggunakan Kurikulum Merdeka.',
    kurikulum: 'Kurikulum Merdeka',
    akreditasi: 'B',
    aktif: true,
    urutan: 2,
  },
  {
    id: 'prog-paket-c-ips',
    slug: 'paket-c-ips',
    nama: 'Paket C IPS',
    jenjang: 'Setara SMA / MA (Peminatan IPS)',
    deskripsi:
      'Program pendidikan kesetaraan tingkat menengah atas dengan peminatan Ilmu Pengetahuan Sosial. Pembelajaran dirancang fleksibel bagi peserta didik reguler maupun yang sudah bekerja.',
    kurikulum: 'Kurikulum Merdeka',
    akreditasi: 'B',
    aktif: true,
    urutan: 3,
  },
];

export const SEED_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    judul: 'Informasi Pra-Pendaftaran Warga Belajar Baru PKBM Bintang',
    slug: 'informasi-pra-pendaftaran-warga-belajar-baru',
    ringkasan:
      'Calon peserta didik Paket A, Paket B, dan Paket C IPS kini dapat mengisi formulir pra-pendaftaran dari rumah sebelum verifikasi berkas dengan pengurus.',
    isi: 'PKBM Bintang Kecamatan Tigaraksa membuka layanan pra-pendaftaran satu pintu melalui situs web resmi untuk program Paket A, Paket B, dan Paket C IPS.\n\nSetelah mengisi formulir pra-pendaftaran, calon peserta didik atau orang tua akan menerima nomor referensi. Jadwal verifikasi berkas dan pembelajaran akan dikonfirmasi oleh pengurus setelah pendaftar dihubungi.',
    gambar: null,
    gambar_keterangan: 'Foto: pelayanan informasi pendaftaran di sekretariat PKBM Bintang',
    status: 'terbit',
    penulis_nama: 'Pengurus PKBM Bintang',
    tanggal_terbit: '2026-11-12T08:00:00Z',
  },
  {
    id: 'news-2',
    judul: 'Penerapan Kurikulum Merdeka di PKBM Bintang Tigaraksa',
    slug: 'penerapan-kurikulum-merdeka-pkbm-bintang',
    ringkasan:
      'Pembelajaran kesetaraan Paket A, Paket B, dan Paket C IPS di PKBM Bintang mengacu pada Kurikulum Merdeka sesuai ketentuan pendidikan nonformal.',
    isi: "Di bawah naungan Yayasan Bina Insan Ma'rif Tigaraksa, PKBM Bintang menyelenggarakan pembelajaran berbasis Kurikulum Merdeka bagi seluruh jenjang kesetaraan.\n\nPendekatan ini memberi ruang bagi tutor untuk menyesuaikan pembelajaran tatap muka dan tugas mandiri dengan kebutuhan warga belajar yang beragam, termasuk peserta didik yang bekerja. Jadwal kelas dikonfirmasi oleh pengurus.",
    gambar: null,
    gambar_keterangan: 'Foto: suasana belajar kelompok warga belajar Paket C IPS',
    status: 'terbit',
    penulis_nama: 'Pengurus PKBM Bintang',
    tanggal_terbit: '2026-11-05T08:00:00Z',
  },
  {
    id: 'news-3',
    judul: 'Panduan Verifikasi Berkas untuk Calon Peserta Didik',
    slug: 'panduan-verifikasi-berkas-calon-peserta-didik',
    ringkasan:
      'Ringkasan langkah verifikasi dokumen resmi setelah calon peserta didik mengirimkan formulir pra-pendaftaran daring.',
    isi: 'Formulir daring di situs web ini berfungsi sebagai pra-pendaftaran untuk mendata calon peserta didik dalam satu pintu.\n\nPada tahap berikutnya, pengurus akan menghubungi nomor yang didaftarkan untuk menjadwalkan pemeriksaan berkas di sekretariat PKBM Bintang.\n\nSebagai persiapan, calon peserta dapat menyiapkan Kartu Keluarga, akta kelahiran, serta ijazah atau rapor terakhir. Konfirmasikan daftar dokumen akhir kepada pengurus karena kebutuhan dapat berbeda menurut jenjang.',
    gambar: null,
    gambar_keterangan: 'Foto: persiapan verifikasi administrasi warga belajar',
    status: 'terbit',
    penulis_nama: 'Pengurus PKBM Bintang',
    tanggal_terbit: '2026-10-28T08:00:00Z',
  },
  {
    id: 'news-4-draf',
    judul: 'Draf Pengumuman Jadwal Ujian Pendidikan Kesetaraan',
    slug: 'draf-pengumuman-jadwal-ujian-kesetaraan',
    ringkasan:
      'Catatan internal pengurus mengenai persiapan jadwal ujian kesetaraan tahun ajaran berjalan.',
    isi: 'Dokumen draf internal ini belum diterbitkan untuk publik.',
    gambar: null,
    gambar_keterangan: 'Foto: ruang kelas persiapan ujian kesetaraan',
    status: 'draf',
    penulis_nama: 'Pengurus PKBM Bintang',
    tanggal_terbit: null,
  },
];

export const SEED_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    judul: 'Orientasi Awal Warga Belajar Baru',
    slug: 'orientasi-awal-warga-belajar-baru',
    tanggal: '2026-11-18',
    lokasi: 'PKBM Bintang, Kp. Pasirnangka, Desa Pasirnangka, Kecamatan Tigaraksa',
    deskripsi:
      'Pertemuan perkenalan tutor, pengenalan tata tertib pembelajaran, serta penyampaian alur belajar Kurikulum Merdeka bagi warga belajar baru Paket A, Paket B, dan Paket C IPS.',
    foto: null,
    foto_keterangan: 'Foto: kegiatan orientasi warga belajar di PKBM Bintang',
  },
  {
    id: 'act-2',
    judul: 'Bimbingan Pembelajaran Tatap Muka Akhir Pekan',
    slug: 'bimbingan-pembelajaran-tatap-muka-akhir-pekan',
    tanggal: '2026-11-09',
    lokasi: 'PKBM Bintang, Kp. Pasirnangka, Desa Pasirnangka, Kecamatan Tigaraksa',
    deskripsi:
      'Sesi diskusi mata pelajaran inti dan pendampingan modul mandiri bagi warga belajar Paket B dan Paket C IPS bersama tutor PKBM Bintang.',
    foto: null,
    foto_keterangan: 'Foto: kegiatan belajar Paket C IPS bersama tutor',
  },
  {
    id: 'act-3',
    judul: 'Sosialisasi Program Kesetaraan kepada Warga Tigaraksa',
    slug: 'sosialisasi-program-kesetaraan-tigaraksa',
    tanggal: '2026-10-20',
    lokasi: 'Kecamatan Tigaraksa, Kabupaten Tangerang',
    deskripsi:
      'Penyampaian informasi layanan pendidikan kesetaraan PKBM Bintang dan pembukaan akses pendaftaran daring agar masyarakat memperoleh informasi resmi secara mudah.',
    foto: null,
    foto_keterangan: 'Foto: penyampaian informasi program kesetaraan di Tigaraksa',
  },
];

export const SEED_BERANDA: SiteContentBeranda = {
  judul_hero: 'Belajar Paket A, B, dan C IPS di Tigaraksa.',
  subjudul_hero:
    "Layanan pendidikan kesetaraan resmi di bawah Yayasan Bina Insan Ma'rif Tigaraksa dengan Kurikulum Merdeka. Daftar dari rumah, pengurus kami menghubungi Anda.",
  teks_tombol_utama: 'Daftar sekarang',
  teks_tautan_wa: 'Hubungi pengurus',
  foto_hero: null,
  foto_hero_keterangan: 'Foto: kegiatan belajar di PKBM Bintang Tigaraksa',
  judul_bagian_program: 'Pilihan Jenjang Pendidikan di PKBM Bintang',
  judul_bagian_alur: 'Tiga Langkah Mudah Mendaftar',
};

export const SEED_PROFIL: SiteContentProfil = {
  nama_lembaga: 'PKBM Bintang',
  npsn: 'P9996858',
  yayasan: "Yayasan Bina Insan Ma'rif Tigaraksa",
  kecamatan: 'Kecamatan Tigaraksa',
  kabupaten: 'Kabupaten Tangerang',
  provinsi: 'Banten',
  status_lembaga: 'Swasta',
  kurikulum: 'Kurikulum Merdeka',
  akreditasi: 'B',
  izin_operasional: '400.3.2/Kep.502/I/Disdik/2024 (TMT 29 Januari 2024)',
  tahun_berdiri: '2020',
  ketua: 'Toto Heryanto, S.M.',
  foto_profil: null,
  foto_profil_keterangan: 'Foto: sekretariat dan ruang belajar PKBM Bintang',
  sejarah:
    "PKBM Bintang merupakan lembaga pendidikan nonformal resmi dan terakreditasi B yang menyediakan program kesetaraan Paket A, Paket B, dan Paket C IPS. Berdiri pada tahun 2020, PKBM Bintang berkomitmen memberikan kesempatan pendidikan yang setara bagi seluruh masyarakat. PKBM Bintang berada di Kecamatan Tigaraksa, Kabupaten Tangerang, di bawah naungan Yayasan Bina Insan Ma'rif Tigaraksa.",
  visi: 'Terciptanya masyarakat yang cerdas, terampil, kreatif, disiplin, memiliki daya saing, serta berakhlak mulia.',
  misi: [
    'Menyelenggarakan layanan pembelajaran berbasis kebutuhan masyarakat.',
    'Mengembangkan dan memfasilitasi usaha-usaha pembelajaran dan pemberdayaan masyarakat secara dinamis sesuai dengan kebutuhan masyarakat setempat.',
    'Meningkatkan kualitas pendidikan masyarakat agar memiliki daya saing melalui pendidikan nonformal.',
  ],
};

export const SEED_KONTAK: SiteContentKontak = {
  alamat:
    'Jl. Aria Jaya Santika, Kp. Pasirnangka RT 004/RW 002, Desa Pasirnangka, Kecamatan Tigaraksa, Kabupaten Tangerang, Banten',
  email: 'pkbmbintang2020@gmail.com',
  nomor_whatsapp: '',
  whatsapp_tautan: '',
  instagram: '@pkbm_bintang',
  instagram_url: 'https://www.instagram.com/pkbmbintang.tigaraksa/',
  tiktok: '@pkbm.bintang',
  tiktok_url: 'https://www.tiktok.com/@pkbm.bintang',
  jam_layanan:
    'Jam layanan sekretariat belum diinformasikan. Silakan hubungi melalui email atau Instagram untuk membuat janji kunjungan.',
  peta_label: 'Cari alamat sekretariat di Google Maps',
  peta_url: 'https://maps.app.goo.gl/8GUhr7LUPTKa39DP7',
};

export const SEED_INFO_PENDAFTARAN: SiteContentInfoPendaftaran = {
  ringkasan:
    'Pendaftaran di situs web ini merupakan tahap pra-pendaftaran satu pintu. Pengurus akan menghubungi Anda untuk konfirmasi jadwal verifikasi berkas.',
  jadwal_pendaftaran:
    'Pra-pendaftaran dapat diajukan melalui situs ini. Jadwal verifikasi berkas dan pembelajaran akan dikonfirmasi oleh pengurus setelah pendaftar dihubungi.',
  syarat: [
    'Mengisi formulir pra-pendaftaran daring dengan data calon peserta dan orang tua/wali yang benar.',
    'Menyetujui penggunaan data untuk keperluan administrasi pendaftaran PKBM Bintang.',
    'Sebagai persiapan, calon peserta dapat menyiapkan Kartu Keluarga, akta kelahiran, serta ijazah atau rapor terakhir. Konfirmasikan daftar dokumen akhir kepada pengurus karena kebutuhan dapat berbeda menurut jenjang.',
  ],
  alur: [
    {
      langkah: 1,
      judul: 'Isi formulir pra-pendaftaran dari rumah',
      deskripsi:
        'Lengkapi data calon peserta didik, pilih program Paket A, Paket B, atau Paket C IPS, lalu catat nomor referensi Anda.',
    },
    {
      langkah: 2,
      judul: 'Pengurus menghubungi pendaftar',
      deskripsi:
        'Pengurus PKBM Bintang meninjau data masuk dan menghubungi nomor yang Anda daftarkan untuk menjadwalkan pertemuan.',
    },
    {
      langkah: 3,
      judul: 'Verifikasi berkas di sekretariat',
      deskripsi:
        'Calon peserta atau orang tua membawa berkas persyaratan resmi ke sekretariat PKBM Bintang di Tigaraksa untuk penetapan status terverifikasi.',
    },
  ],
};

export const SEED_KNOWLEDGE_ENTRIES: KnowledgeEntry[] = [
  {
    id: 'kb-seed-1',
    kategori: 'faq',
    topik: 'Program pendidikan yang tersedia di PKBM Bintang',
    isi: 'PKBM Bintang (NPSN P9996858) menyelenggarakan tiga program pendidikan kesetaraan berakreditasi B menggunakan Kurikulum Merdeka: Paket A (setara SD), Paket B (setara SMP), dan Paket C IPS (setara SMA peminatan IPS).',
    status: 'disetujui',
    created_at: '2026-11-01T08:00:00Z',
    updated_at: '2026-11-01T08:00:00Z',
  },
  {
    id: 'kb-seed-2',
    kategori: 'syarat_pendaftaran',
    topik: 'Cara dan syarat pra-pendaftaran daring',
    isi: 'Calon peserta didik mengisi formulir pra-pendaftaran di website resmi (nama calon peserta, tanggal lahir, program pilihan, nama orang tua/wali, nomor WhatsApp, alamat singkat, dan persetujuan penggunaan data). Sebagai persiapan verifikasi, siapkan Kartu Keluarga, akta kelahiran, serta ijazah atau rapor terakhir; pengurus akan mengonfirmasi daftar dokumen akhir sesuai jenjang.',
    status: 'disetujui',
    created_at: '2026-11-01T08:05:00Z',
    updated_at: '2026-11-01T08:05:00Z',
  },
  {
    id: 'kb-seed-3',
    kategori: 'jadwal',
    topik: 'Jadwal pendaftaran dan kegiatan belajar',
    isi: 'Pra-pendaftaran dapat diajukan melalui situs ini. Jadwal verifikasi berkas dan pembelajaran akan dikonfirmasi oleh pengurus setelah pendaftar dihubungi.',
    status: 'disetujui',
    created_at: '2026-11-01T08:10:00Z',
    updated_at: '2026-11-01T08:10:00Z',
  },
  {
    id: 'kb-seed-4',
    kategori: 'kontak',
    topik: 'Alamat dan kontak pengurus PKBM Bintang',
    isi: "PKBM Bintang berada di bawah Yayasan Bina Insan Ma'rif Tigaraksa. Alamat sekretariat: Jl. Aria Jaya Santika, Kp. Pasirnangka RT 004/RW 002, Desa Pasirnangka, Kecamatan Tigaraksa, Kabupaten Tangerang, Banten. Email: pkbmbintang2020@gmail.com. Instagram: @pkbm_bintang (https://www.instagram.com/pkbmbintang.tigaraksa/). TikTok: @pkbm.bintang (https://www.tiktok.com/@pkbm.bintang).",
    status: 'disetujui',
    created_at: '2026-11-01T08:15:00Z',
    updated_at: '2026-11-01T08:15:00Z',
  },
  {
    id: 'kb-seed-6',
    kategori: 'faq',
    topik: 'Tahun berdiri dan profil PKBM Bintang',
    isi: "PKBM Bintang merupakan lembaga pendidikan nonformal resmi dan terakreditasi B yang menyediakan program kesetaraan Paket A, Paket B, dan Paket C IPS. Berdiri pada tahun 2020, PKBM Bintang berkomitmen memberikan kesempatan pendidikan yang setara bagi seluruh masyarakat. PKBM Bintang berada di Kecamatan Tigaraksa, Kabupaten Tangerang, di bawah naungan Yayasan Bina Insan Ma'rif Tigaraksa.\n\nVisi: Terciptanya masyarakat yang cerdas, terampil, kreatif, disiplin, memiliki daya saing, serta berakhlak mulia.\n\nMisi utama:\n1. Menyelenggarakan layanan pembelajaran berbasis kebutuhan masyarakat.\n2. Mengembangkan dan memfasilitasi usaha-usaha pembelajaran dan pemberdayaan masyarakat secara dinamis sesuai dengan kebutuhan masyarakat setempat.\n3. Meningkatkan kualitas pendidikan masyarakat agar memiliki daya saing melalui pendidikan nonformal.",
    status: 'disetujui',
    created_at: '2026-11-02T09:05:00Z',
    updated_at: '2026-11-02T09:05:00Z',
  },
  {
    id: 'kb-seed-5',
    kategori: 'faq',
    topik: 'Draf internal kebijakan pindah program',
    isi: 'Entri draf ini belum disetujui pengurus sehingga tidak boleh dipakai oleh chatbot.',
    status: 'draf',
    created_at: '2026-11-02T09:00:00Z',
    updated_at: '2026-11-02T09:00:00Z',
  },
];

