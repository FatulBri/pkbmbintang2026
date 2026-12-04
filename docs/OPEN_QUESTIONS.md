# Pertanyaan Terbuka dan Data Resmi yang Perlu Dikonfirmasi

Dokumen ini mencatat seluruh hal yang belum dirinci di `docs/PRD.md`, klarifikasi langsung dari penyusun/pengurus, serta data resmi PKBM Bintang yang masih ditandai `[ISI DATA RESMI]` agar tidak dikarang.

## 1. Klarifikasi Pemangku Kepentingan (Telah Diterapkan pada Kode & Skema)

1. **Daftar Program Kesetaraan (`programs`)**: Meskipun draf awal `docs/PRD.md` mencantumkan Paket C IPA dan Paket C IPS, hasil klarifikasi langsung (02 Desember 2026) menegaskan bahwa **PKBM Bintang hanya menyelenggarakan Paket A, Paket B, dan Paket C IPS (tanpa peminatan IPA)**. Skema `seed.sql`, halaman publik, dan formulir pendaftaran telah disesuaikan, sementara `registrations` dan `programs` dibuat dinamis tanpa penguncian daftar program di kode.
2. **Seluruh Konten Dapat Diubah di Panel Admin**: Seluruh bagian teks dan foto pada Beranda (`site_content` kunci `beranda`), Profil (`profil`), Kontak (`kontak`), Informasi Pendaftaran (`info_pendaftaran`), Program (`programs`), Berita (`news`), dan Kegiatan (`activities`) dibaca langsung dari basis data agar dapat dikelola sepenuhnya melalui Panel Admin pada tahap berikutnya.

## 2. Keputusan Terbuka dari PRD Bagian 14

1. **Ruang lingkup formulir pendaftaran (`FR-REG`)**: PRD mengasumsikan formulir pra-pendaftaran satu pintu tanpa unggah dokumen dan tanpa pembayaran. Perlu konfirmasi final dari pengurus PKBM Bintang.
2. **Hak akses peran Tutor (`FR-ADM-03`)**: PRD mengasumsikan Tutor hanya mengelola `news` dan `activities` (tidak mengakses `registrations`, akun tutor, maupun `knowledge_entries`). Perlu konfirmasi pengurus.
3. **Konsistensi lingkup web (React Native)**: Aplikasi dibatasi pada web responsif untuk ponsel dan laptop.
4. **Penyedia LLM dan model (`LLM_MODEL`)**: Perlu ditetapkan sebelum tahap implementasi chatbot aktif.
5. **Lingkungan deploy pengujian**: Menentukan apakah pengujian Playwright akhir dijalankan secara lokal atau pada staging sementara.

## 3. Data Resmi yang Masih Perlu Dikonfirmasi

Data berikut belum diberikan dan karena itu ditandai sebagai belum tersedia atau disampaikan sebagai panduan umum:

1. **Profil (`site_content` -> `profil`)**:
   - Tahun berdiri.
   - Rumusan visi dan misi resmi.
2. **Kontak & Lokasi (`site_content` -> `kontak`)**:
   - Nomor WhatsApp resmi pengurus aktif untuk layanan informasi dan eskalasi chatbot (`WHATSAPP_PENGURUS`).
   - Jam layanan sekretariat.
   - Pin atau koordinat Google Maps yang tepat; tautan saat ini hanya mencari alamat yang diberikan.
3. **Informasi Pendaftaran (`site_content` -> `info_pendaftaran` & `knowledge_entries`)**:
   - Jadwal belajar masing-masing program (Paket A, Paket B, Paket C IPS).
   - Jadwal pembukaan gelombang pendaftaran dan batas tanggal resmi.
   - Daftar akhir dokumen yang diminta untuk tiap jenjang. Situs saat ini menampilkan panduan umum dan meminta calon pendaftar mengonfirmasi daftar final kepada pengurus.
