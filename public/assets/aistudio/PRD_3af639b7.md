# Product Requirements Document (PRD)

**Sistem Informasi Berbasis Web dengan Integrasi AI Chatbot dan Pengujian Otomatis Playwright pada PKBM Bintang Kabupaten Tangerang**

Penyusun: Muhamad Fathul Bari 

---

## 1. Ringkasan Produk

PKBM Bintang (NPSN P9996858, Kecamatan Tigaraksa, Kabupaten Tangerang) menyampaikan informasi layanan lewat WhatsApp, Instagram, brosur, dan kedatangan langsung. Pertanyaan tersering menyangkut pendaftaran, biaya, dan jadwal, dan pendaftaran belum terkelola dalam satu pintu (observasi dan wawancara awal, 11 November 2026).

Produk ini adalah **website responsif** yang menjadi satu pintu informasi dan pendaftaran PKBM Bintang. Website memuat profil lembaga, program, berita, kegiatan, informasi dan formulir pendaftaran, serta kontak. Pengurus mengelola konten dan data pendaftar lewat panel admin. Sebuah **chatbot berbasis LLM** berfungsi sebagai asisten informasi dengan pengetahuan terbatas pada informasi resmi lembaga, dan mengeskalasi ke pengurus bila pertanyaan di luar cakupan. Seluruh alur utama diverifikasi dengan **pengujian E2E otomatis Playwright** yang terdokumentasi dan dapat dijalankan ulang.

**Catatan penelitian:** produk ini adalah prototipe untuk penelitian skripsi. Penelitian berakhir pada pengujian dan evaluasi prototipe (Pembatasan Penelitian butir 8), sehingga operasional jangka panjang berada di luar cakupan.

## 2. Latar Belakang dan Masalah

| Kategori | Uraian | Implikasi pada produk |
|---|---|---|
| Masalah aktual | Informasi dan pendaftaran tersebar di banyak kanal, belum satu pintu | Website sebagai sumber informasi tunggal dan formulir pendaftaran terpusat |
| Kebutuhan pengguna | Pengunjung butuh profil, program, berita, kegiatan, pendaftaran, kontak; pengurus butuh panel admin; akses via ponsel dan laptop | Fitur inti dan desain responsif |
| Peluang 1 | Chatbot sebagai asisten informasi dengan batas pengetahuan dan eskalasi | Chatbot LLM terbatas pada basis pengetahuan resmi, ada fallback dan eskalasi |
| Peluang 2 | Pengujian E2E otomatis yang terdokumentasi dan dapat diulang | Suite Playwright, dokumentasi test case, laporan |

## 3. Tujuan, Non-Tujuan, dan Indikator Keberhasilan

### 3.1 Tujuan

1. Menyediakan satu pintu informasi dan pendaftaran PKBM Bintang yang dapat diakses lewat ponsel dan laptop.
2. Mengurangi beban pengurus menjawab pertanyaan berulang (FAQ, jadwal, syarat pendaftaran, kontak) lewat chatbot, tanpa menggantikan pengurus.
3. Menyediakan panel admin agar pengurus dapat memperbarui konten, basis pengetahuan chatbot, dan melihat data pendaftar.
4. Menghasilkan bukti verifikasi fungsional yang terdokumentasi dan dapat diulang melalui Playwright.

### 3.2 Non-Tujuan (selaras Pembatasan Penelitian)

- Menilai ketepatan semantik jawaban chatbot melalui assertion Playwright. Evaluasi kualitas jawaban menjadi saran penelitian lanjutan.
- Uji beban dan performa, uji penetrasi keamanan, perbandingan dengan Selenium atau Cypress.
- Mengukur dampak sistem terhadap jumlah pendaftar atau kepuasan layanan.
- Fitur di luar kebutuhan inti: LMS atau e-learning, nilai dan rapor, absensi, keuangan dan pembayaran, aplikasi mobile native.
- Informasi biaya di dalam chatbot (lihat FR-CB-05).
- Operasional dan pemeliharaan jangka panjang.

### 3.3 Indikator Keberhasilan

Indikator mengikuti Pertanyaan Penelitian 4, yaitu persentase test case yang lulus dan temuan kegagalan yang teridentifikasi.

| Indikator | Target |
|---|---|
| Persentase test case lulus pada suite akhir | Dilaporkan apa adanya per peramban dan per viewport. Target internal: semua test case prioritas P1 lulus sebelum pelaporan |
| Temuan kegagalan | Seluruh kegagalan dicatat (ID test, langkah, bukti tangkapan layar atau video, status perbaikan) |
| Kemampuan dijalankan ulang | Suite berjalan dengan satu perintah dari repositori bersih dan menghasilkan laporan dengan struktur yang sama |
| Cakupan kebutuhan | Setiap kebutuhan fungsional P1 terpetakan ke minimal satu test case (matriks keterlacakan, bagian 11) |

## 4. Pengguna dan Peran

| Peran | Deskripsi | Akses |
|---|---|---|
| Pengunjung / masyarakat | Calon peserta didik, orang tua, masyarakat umum | Halaman publik, chatbot, formulir pendaftaran. Tanpa login |
| Admin / pengurus | Pengurus PKBM Bintang | Akses penuh panel admin: konten, pendaftar, basis pengetahuan chatbot, akun tutor, log chatbot |
| Tutor | Pendidik PKBM Bintang | Akses terbatas panel admin (asumsi: mengelola berita dan kegiatan; perlu dikonfirmasi pengurus, lihat bagian 14) |

**Perangkat:** ponsel dan laptop (desain mobile-first).

## 5. Lingkup Fitur

| Modul | Prioritas | Ringkas |
|---|---|---|
| Halaman publik (profil, program, berita, kegiatan, info pendaftaran, kontak) | P1 | Konten informatif terstruktur |
| Pendaftaran satu pintu | P1 | Formulir pra-pendaftaran dan pengelolaan pendaftar oleh admin |
| Panel admin | P1 | CRUD konten, pendaftar, akun |
| Chatbot asisten informasi | P1 | FAQ, jadwal, syarat pendaftaran, kontak; fallback dan eskalasi |
| Kelola basis pengetahuan chatbot | P1 | Admin menyetujui dan mengubah sumber informasi chatbot |
| Log percakapan chatbot | P2 | Untuk evaluasi dan perbaikan |
| Suite pengujian Playwright | P1 | Test case, laporan, dokumentasi |

## 6. Kebutuhan Fungsional

Prioritas: P1 wajib, P2 sebaiknya ada bila waktu cukup.

### 6.1 Halaman Publik (FR-PUB)

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
|---|---|---|---|
| FR-PUB-01 | Beranda memuat ringkasan lembaga, tautan ke program, berita terbaru, kegiatan terbaru, dan ajakan mendaftar | Seluruh bagian tampil, tautan menuju halaman yang benar | P1 |
| FR-PUB-02 | Halaman Profil: sejarah singkat, visi misi, yayasan, legalitas (NPSN, izin operasional), akreditasi, Kurikulum Merdeka | Data sesuai informasi resmi yang disetujui pengurus | P1 |
| FR-PUB-03 | Halaman Program: Paket A, Paket B, Paket C IPA, Paket C IPS beserta deskripsi dan akreditasi | Keempat program tampil, halaman detail dapat dibuka | P1 |
| FR-PUB-04 | Halaman Berita: daftar berita terbit dengan paginasi, halaman detail berita | Hanya berita berstatus terbit yang tampil, urut terbaru | P1 |
| FR-PUB-05 | Halaman Kegiatan: daftar dan detail kegiatan (tanggal, deskripsi, foto) | Kegiatan tampil sesuai data admin | P1 |
| FR-PUB-06 | Halaman Informasi Pendaftaran: syarat, alur, jadwal pendaftaran, dan tombol menuju formulir | Konten sama dengan basis pengetahuan resmi | P1 |
| FR-PUB-07 | Halaman Kontak: alamat, nomor WhatsApp pengurus, tautan Instagram, peta lokasi | Tautan WhatsApp membuka percakapan ke nomor pengurus | P1 |
| FR-PUB-08 | Navigasi konsisten (menu desktop, menu hamburger di ponsel) | Semua menu dapat diakses di kedua viewport | P1 |
| FR-PUB-09 | Metadata SEO dasar (judul, deskripsi) per halaman | Judul halaman unik | P2 |

### 6.2 Pendaftaran Satu Pintu (FR-REG)

Asumsi: formulir pra-pendaftaran sederhana tanpa unggah dokumen dan tanpa pembayaran. Pengurus tetap memverifikasi secara manual. Perlu konfirmasi pengurus.

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
|---|---|---|---|
| FR-REG-01 | Pengunjung mengisi formulir: nama calon peserta, tanggal lahir, program yang diminati (Paket A/B/C IPA/C IPS), nama orang tua atau wali, nomor WhatsApp, alamat singkat, persetujuan penggunaan data | Data tersimpan dan status awal "Baru" | P1 |
| FR-REG-02 | Validasi sisi klien dan server (wajib isi, format nomor telepon, tanggal lahir valid, persetujuan dicentang) | Pesan galat jelas tiap kolom, data tidak tersimpan bila tidak valid | P1 |
| FR-REG-03 | Setelah kirim, tampil halaman konfirmasi berisi nomor referensi | Nomor referensi unik | P1 |
| FR-REG-04 | Pencegahan pengiriman ganda (tombol nonaktif saat proses, batas laju per IP) | Klik ganda tidak membuat dua data | P2 |
| FR-REG-05 | Admin melihat daftar pendaftar, mencari dan menyaring (program, status), melihat detail, mengubah status (Baru, Dihubungi, Terverifikasi, Ditolak/Dibatalkan) | Perubahan status tersimpan dan tampil | P1 |
| FR-REG-06 | Admin mengekspor data pendaftar ke CSV | File CSV berisi kolom sesuai | P2 |

### 6.3 Panel Admin (FR-ADM)

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
|---|---|---|---|
| FR-ADM-01 | Login dengan email dan kata sandi, logout | Kredensial salah ditolak dengan pesan umum, sesi berakhir saat logout | P1 |
| FR-ADM-02 | Halaman admin tidak dapat diakses tanpa login | Akses langsung ke URL admin diarahkan ke halaman login | P1 |
| FR-ADM-03 | Kontrol akses berbasis peran: admin dan tutor | Tutor tidak dapat membuka menu yang hanya untuk admin (pendaftar, akun, basis pengetahuan) | P1 |
| FR-ADM-04 | CRUD Berita (judul, isi, gambar sampul, status draf atau terbit) | Draf tidak tampil di publik, terbit tampil | P1 |
| FR-ADM-05 | CRUD Kegiatan (judul, tanggal, deskripsi, foto) | Perubahan tampil di halaman publik | P1 |
| FR-ADM-06 | Ubah konten profil, program, informasi pendaftaran, dan kontak | Perubahan tampil di halaman publik | P1 |
| FR-ADM-07 | Kelola akun tutor (tambah, nonaktifkan, setel ulang kata sandi) | Akun nonaktif tidak dapat login | P1 |
| FR-ADM-08 | Dasbor ringkas: jumlah pendaftar baru, berita, kegiatan | Angka sesuai data | P2 |

### 6.4 Chatbot Asisten Informasi (FR-CB)

Chatbot menggunakan LLM melalui API yang dibatasi pada basis pengetahuan informasi resmi lembaga. Chatbot adalah pendukung pengurus, bukan pengganti.

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
|---|---|---|---|
| FR-CB-01 | Widget chat tersedia di seluruh halaman publik (tombol mengambang, panel percakapan) di laptop dan ponsel | Widget dapat dibuka dan ditutup, input pesan berfungsi | P1 |
| FR-CB-02 | Pengguna mengirim pesan, sistem menampilkan indikator mengetik lalu respons | Pesan pengguna dan respons tampil berurutan, kondisi galat ditangani | P1 |
| FR-CB-03 | Cakupan topik: FAQ, jadwal, syarat pendaftaran, kontak | Pertanyaan dalam cakupan dijawab berdasarkan basis pengetahuan | P1 |
| FR-CB-04 | Jawaban hanya bersumber dari basis pengetahuan yang disetujui pengurus. Instruksi sistem melarang menjawab dari pengetahuan umum model | Pertanyaan tanpa dasar pada basis pengetahuan memicu fallback | P1 |
| FR-CB-05 | Informasi biaya tidak ada pada basis pengetahuan. Pertanyaan tentang biaya diarahkan kepada pengurus | Respons memuat arahan ke pengurus dan tombol kontak, tidak menyebut nominal | P1 |
| FR-CB-06 | Fallback: bila pertanyaan di luar cakupan atau tidak ditemukan dasarnya, chatbot menyatakan tidak dapat menjawab | Pesan fallback tampil bersama opsi eskalasi | P1 |
| FR-CB-07 | Eskalasi: tombol "Hubungi pengurus" membuka WhatsApp pengurus dengan pesan awal terisi ringkasan pertanyaan | Tautan WhatsApp valid dan tampil pada jalur fallback dan biaya | P1 |
| FR-CB-08 | Chatbot tidak memberi konsultasi atau penilaian di luar cakupan (misalnya konsultasi pribadi, penilaian kelayakan) | Permintaan di luar cakupan diarahkan ke pengurus | P1 |
| FR-CB-09 | Penafian singkat: jawaban otomatis dapat keliru, untuk kepastian hubungi pengurus | Penafian terlihat pada widget | P1 |
| FR-CB-10 | Jawaban sistematis dan ringkas dalam Bahasa Indonesia | Bahasa respons Indonesia | P2 |
| FR-CB-11 | Pembatasan laju dan panjang pesan, penanganan galat API (waktu habis, kuota) dengan pesan ramah dan opsi eskalasi | Saat API gagal, tampil pesan galat dan opsi eskalasi, aplikasi tidak rusak | P1 |
| FR-CB-12 | Log percakapan anonim (waktu, pertanyaan, jenis hasil: terjawab, fallback, biaya, galat) tanpa data identitas | Log tersimpan, dapat dilihat admin | P2 |

### 6.5 Kelola Basis Pengetahuan Chatbot (FR-KB)

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
|---|---|---|---|
| FR-KB-01 | Admin menambah, mengubah, dan menghapus entri pengetahuan (kategori: FAQ, jadwal, syarat pendaftaran, kontak; pertanyaan atau topik; isi jawaban resmi) | Entri tersimpan dan tampil di daftar | P1 |
| FR-KB-02 | Status entri: draf atau disetujui. Hanya entri disetujui yang dipakai chatbot | Entri draf tidak muncul pada jawaban | P1 |
| FR-KB-03 | Kategori "biaya" tidak tersedia sebagai kategori entri | Tidak ada opsi biaya pada formulir entri | P1 |
| FR-KB-04 | Konten halaman Informasi Pendaftaran dan Kontak dapat disinkronkan dengan entri pengetahuan agar satu sumber kebenaran | Perubahan satu sumber tercermin pada sumber lain | P2 |

## 7. Alur Pengguna Utama

1. **Pengunjung mencari informasi:** Beranda, Program, Informasi Pendaftaran, Kontak.
2. **Pengunjung mendaftar:** Informasi Pendaftaran, Formulir, validasi, Konfirmasi dengan nomor referensi.
3. **Pengunjung bertanya ke chatbot:** buka widget, kirim pertanyaan, terima jawaban. Bila di luar cakupan atau soal biaya, tampil fallback dan tombol eskalasi ke WhatsApp pengurus.
4. **Admin mengelola konten:** login, buat berita (draf), terbitkan, cek di halaman publik.
5. **Admin menangani pendaftar:** login, daftar pendaftar, buka detail, ubah status.
6. **Admin memperbarui basis pengetahuan:** tambah entri, setujui, chatbot memakainya.

## 8. Kebutuhan Nonfungsional

| ID | Kategori | Kebutuhan |
|---|---|---|
| NFR-01 | Kompatibilitas | Berfungsi pada Chromium, Firefox, dan WebKit, pada viewport laptop dan ponsel |
| NFR-02 | Responsivitas | Tata letak tidak patah pada lebar 360 px hingga layar laptop. Tidak ada gulir horizontal |
| NFR-03 | Keamanan | HTTPS, kata sandi tersimpan terenkripsi (hash), kontrol akses berbasis peran, Row Level Security pada basis data, kunci API LLM hanya di server, validasi input dan perlindungan dari XSS |
| NFR-04 | Privasi | Data pendaftar minimal dan hanya untuk keperluan pendaftaran, persetujuan eksplisit, chatbot tidak meminta atau menyimpan data pribadi, log chatbot tanpa identitas |
| NFR-05 | Keandalan chatbot | Penanganan galat API dan waktu habis, aplikasi tetap dapat dipakai bila chatbot gagal |
| NFR-06 | Kegunaan | Bahasa Indonesia, tombol dan teks terbaca di ponsel, label formulir jelas, kontras warna memadai |
| NFR-07 | Kemampuan diuji | Elemen kunci memiliki atribut pengujian stabil (misalnya data-testid), tersedia data uji dan akun uji khusus lingkungan uji |
| NFR-08 | Kemampuan dijalankan ulang | Lingkungan uji dapat dibangun ulang dengan skrip, data uji dapat direset ke kondisi awal |
| NFR-09 | Kemudahan pemeliharaan | Kode dalam repositori Git, konfigurasi lewat variabel lingkungan, README dengan langkah instalasi |

Catatan: uji beban dan performa tidak dilakukan (di luar cakupan), sehingga NFR tidak memuat target performa yang diuji.

## 9. Arsitektur dan Teknologi

| Lapisan | Pilihan | Peran |
|---|---|---|
| Frontend | Next.js (App Router, React, TypeScript), responsif mobile-first | Halaman publik, formulir, panel admin, widget chat |
| Backend / BaaS | Supabase: PostgreSQL, Auth, Storage, Row Level Security | Data, autentikasi peran, gambar berita dan kegiatan |
| Layanan chatbot | Route handler Next.js (server) memanggil API LLM | Menyusun prompt, menyisipkan basis pengetahuan disetujui, menyaring dan mengembalikan jawaban. Kunci API hanya di server |
| Pengujian | Playwright (Chromium, Firefox, WebKit) | E2E fungsional, laporan HTML, tangkapan layar dan video saat gagal |
| Eksekusi uji | Lokal dan opsional CI (GitHub Actions) | Menjalankan ulang suite |

**Catatan React Native:** sempro membatasi sistem pada web yang diakses lewat ponsel dan laptop. Jika React Native tetap dipakai di tugas lain, pada skripsi sebaiknya dicatat sebagai pengembangan lanjutan agar tidak bertentangan dengan Pembatasan Penelitian butir 2.

### 9.1 Rancangan Chatbot

- **Basis pengetahuan:** tabel entri (kategori, topik, isi, status). Karena cakupan kecil (FAQ, jadwal, syarat, kontak), seluruh entri berstatus disetujui dapat disisipkan langsung ke prompt. Pendekatan ini sederhana dan mudah dijelaskan di BAB III. Pencarian vektor tidak diperlukan.
- **Instruksi sistem:** hanya jawab berdasarkan konteks yang diberikan, jika tidak ada dasarnya nyatakan tidak tahu dan arahkan ke pengurus, jangan menyebut biaya, jangan memberi konsultasi, gunakan Bahasa Indonesia ringkas.
- **Klasifikasi hasil:** setiap respons ditandai (terjawab, fallback, biaya, galat) agar UI dapat menampilkan tombol eskalasi secara deterministik, tidak bergantung pada teks bebas LLM.
- **Pengaman:** filter kata kunci biaya sebelum memanggil LLM (jalur biaya langsung diarahkan tanpa memanggil model), batas panjang pesan, batas laju.
- **Mode uji:** variabel lingkungan yang mengganti panggilan LLM dengan respons terkendali (mock) agar test case alur chatbot deterministik dan tidak bergantung pada jaringan atau kuota API. Ini sejalan dengan pembatasan bahwa Playwright menguji fungsi alur, bukan kebenaran semantik.

### 9.2 Model Data (garis besar)

| Tabel | Kolom utama |
|---|---|
| profiles | id, nama, peran (admin atau tutor), aktif |
| news | id, judul, slug, isi, gambar, status, penulis, tanggal terbit |
| activities | id, judul, tanggal, deskripsi, foto |
| programs | id, nama (Paket A, B, C IPA, C IPS), deskripsi, akreditasi |
| site_content | kunci (profil, kontak, info pendaftaran), isi |
| registrations | id, nomor referensi, nama calon, tanggal lahir, program, nama wali, no. WhatsApp, alamat, status, waktu dibuat |
| knowledge_entries | id, kategori, topik, isi, status |
| chat_logs | id, waktu, pertanyaan, jenis hasil |

## 10. Rancangan Pengujian Playwright

Sesuai Pembatasan Penelitian butir 5 dan 6: pengujian fungsional black-box berbasis E2E pada alur pengunjung, alur admin, dan alur chatbot yang dapat diuji secara fungsional. Ketepatan semantik jawaban tidak dinilai.

### 10.1 Lingkungan Uji

- Peramban: Chromium, Firefox, WebKit.
- Viewport: laptop (misalnya 1366x768) dan ponsel (misalnya emulasi 390x844).
- Lingkungan: instans aplikasi lokal atau staging dengan basis data uji terpisah dari data produksi, dengan data awal (seed) yang dapat direset.
- Akun uji: satu admin dan satu tutor khusus uji.
- Chatbot: mode uji (mock) untuk test deterministik. Opsional satu uji asap terhadap LLM sungguhan yang hanya memeriksa bahwa respons tampil.
- Artefak: laporan HTML, tangkapan layar dan video untuk test gagal.

### 10.2 Daftar Test Case Awal

| ID | Alur | Skenario | Hasil yang diharapkan |
|---|---|---|---|
| TC-PUB-01 | Pengunjung | Buka beranda dan seluruh menu utama | Setiap halaman terbuka tanpa galat dengan judul benar |
| TC-PUB-02 | Pengunjung | Buka daftar dan detail berita | Hanya berita terbit tampil, detail benar |
| TC-PUB-03 | Pengunjung | Buka halaman Program dan detail program | Empat program tampil |
| TC-PUB-04 | Pengunjung | Buka halaman Kontak dan klik tautan WhatsApp | Tautan mengarah ke nomor pengurus |
| TC-PUB-05 | Pengunjung (ponsel) | Navigasi lewat menu hamburger | Semua menu dapat dibuka |
| TC-REG-01 | Pendaftaran | Isi formulir valid dan kirim | Halaman konfirmasi dengan nomor referensi |
| TC-REG-02 | Pendaftaran | Kirim formulir kosong | Pesan galat tiap kolom wajib, data tidak tersimpan |
| TC-REG-03 | Pendaftaran | Nomor telepon atau tanggal lahir tidak valid | Pesan galat sesuai |
| TC-REG-04 | Pendaftaran | Kirim tanpa centang persetujuan | Ditolak dengan pesan |
| TC-ADM-01 | Admin | Login dengan kredensial benar | Masuk ke dasbor |
| TC-ADM-02 | Admin | Login dengan kredensial salah | Ditolak, pesan umum |
| TC-ADM-03 | Admin | Akses URL admin tanpa login | Diarahkan ke login |
| TC-ADM-04 | Admin | Buat berita draf lalu terbitkan | Draf tidak tampil di publik, terbit tampil |
| TC-ADM-05 | Admin | Ubah dan hapus kegiatan | Perubahan tercermin di halaman publik |
| TC-ADM-06 | Admin | Ubah status pendaftar | Status baru tersimpan dan tampil |
| TC-ADM-07 | Tutor | Coba buka menu khusus admin | Akses ditolak atau menu tidak tersedia |
| TC-ADM-08 | Admin | Logout | Sesi berakhir, halaman admin tidak dapat dibuka |
| TC-CB-01 | Chatbot | Buka dan tutup widget | Widget tampil dan tertutup |
| TC-CB-02 | Chatbot | Kirim pesan dalam cakupan (mode uji) | Pesan pengguna dan respons tampil berurutan |
| TC-CB-03 | Chatbot | Kirim pertanyaan tentang biaya | Respons mengarahkan ke pengurus dan tombol kontak tampil |
| TC-CB-04 | Chatbot | Kirim pertanyaan di luar cakupan | Pesan fallback dan tombol eskalasi tampil |
| TC-CB-05 | Chatbot | Klik tombol eskalasi | Tautan WhatsApp pengurus valid |
| TC-CB-06 | Chatbot | Simulasi API gagal atau waktu habis | Pesan galat dan opsi eskalasi tampil, halaman tetap berfungsi |
| TC-CB-07 | Chatbot | Kirim pesan kosong atau terlalu panjang | Ditolak oleh validasi |
| TC-CB-08 | Chatbot (ponsel) | Gunakan chatbot di viewport ponsel | Widget terpakai tanpa elemen terpotong |
| TC-CB-09 | Basis pengetahuan | Admin menambah entri disetujui dan entri draf | Hanya entri disetujui yang dipakai (diverifikasi pada mode uji berbasis entri) |

Total awal: 27 test case, dijalankan pada tiga peramban dan dua viewport sesuai relevansi. Jumlah akhir ditetapkan di BAB III dan dapat disesuaikan.

### 10.3 Pelaporan

Untuk setiap test case: ID, skenario, langkah, hasil diharapkan, hasil aktual, status (lulus atau gagal), peramban, viewport, bukti. Ringkasan: jumlah dan persentase lulus (keseluruhan, per peramban, per viewport), daftar kegagalan dengan analisis penyebab (cacat aplikasi, kesalahan skrip, atau ketidakstabilan lingkungan), dan siklus perbaikan lalu uji ulang. Pelaporan juga mengakui keterbatasan, termasuk bahwa lulus uji tidak menjamin kebenaran semantik jawaban chatbot.

## 11. Matriks Keterlacakan

| Pertanyaan Penelitian | Dipenuhi oleh |
|---|---|
| PP1 Kebutuhan fungsional dan nonfungsional | Bagian 6 dan 8 (diperdalam lewat analisis kebutuhan BAB III) |
| PP2 Rancangan sistem dan chatbot | Bagian 7, 9, dan 9.1 (diagram use case, ERD, arsitektur, alur chatbot di BAB III) |
| PP3 Rancangan pengujian Playwright | Bagian 10 |
| PP4 Hasil pelaksanaan pengujian | Bagian 3.3 dan 10.3 |

| Kebutuhan | Test case |
|---|---|
| FR-PUB-01 sampai 08 | TC-PUB-01 sampai 05 |
| FR-REG-01 sampai 05 | TC-REG-01 sampai 04, TC-ADM-06 |
| FR-ADM-01 sampai 07 | TC-ADM-01 sampai 08 |
| FR-CB-01 sampai 11 | TC-CB-01 sampai 08 |
| FR-KB-01 sampai 03 | TC-CB-09 |

## 12. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Chatbot berhalusinasi (Ji et al., 2023) | Informasi keliru kepada pengunjung | Basis pengetahuan terbatas dan disetujui, instruksi sistem ketat, fallback dan eskalasi, penafian, log untuk evaluasi |
| Chatbot menjawab biaya | Melanggar batasan penelitian | Jalur biaya diarahkan tanpa memanggil LLM, tidak ada data biaya di basis pengetahuan |
| Tes chatbot tidak stabil karena LLM nondeterministik | Hasil uji tidak dapat diulang | Mode uji (mock), assertion pada fungsi alur bukan teks jawaban |
| Hasil negatif palsu Playwright (seperti dilaporkan Antonczak dan Bylina, 2024) | Persentase lulus tidak mewakili kondisi sebenarnya | Auto-waiting, locator berbasis peran atau data-testid, ulang terkontrol, analisis setiap kegagalan |
| Kuota atau biaya API LLM | Chatbot tidak tersedia | Batas laju, penanganan galat, pilihan model hemat biaya |
| Data pendaftar bersifat pribadi | Risiko privasi | Data minimal, RLS, persetujuan, akses hanya admin |
| Data resmi belum lengkap atau belum disetujui | Basis pengetahuan kosong | Kumpulkan dan setujui data dari pengurus sejak awal |
| Perbedaan perilaku WebKit | Kegagalan khusus peramban | Dilaporkan per peramban, bagian dari analisis |

## 13. Tahapan Pelaksanaan (usulan)

| Tahap | Keluaran |
|---|---|
| 1. Analisis kebutuhan | Daftar kebutuhan disepakati pengurus, data resmi terkumpul |
| 2. Perancangan | Use case, ERD, arsitektur, wireframe, rancangan chatbot |
| 3. Implementasi prototipe | Website, panel admin, chatbot |
| 4. Perancangan test case | Dokumen test case, data uji, akun uji |
| 5. Pelaksanaan uji | Suite Playwright berjalan, laporan, siklus perbaikan |
| 6. Evaluasi dan pelaporan | Persentase lulus, temuan kegagalan, kesimpulan dan saran |

## 14. Asumsi dan Pertanyaan Terbuka

Hal berikut belum tegas di sempro dan perlu keputusan penyusun atau pengurus.

1. **Pendaftaran:** sempro menyebut "informasi pendaftaran" dan masalah "belum satu pintu". PRD ini mengasumsikan ada formulir pra-pendaftaran. Jika hanya informasi, hapus modul FR-REG dan test terkait.
2. **Hak akses tutor:** sempro menyebut tutor sebagai pengguna tetapi tidak merinci fiturnya. PRD mengasumsikan tutor mengelola berita dan kegiatan. Konfirmasikan ke pengurus.
3. **React Native:** lihat catatan bagian 9 agar konsisten dengan lingkup web.
4. **Penyedia LLM dan model:** belum ditetapkan, tentukan sesuai anggaran dan ketersediaan API.
5. **Instrumen kebutuhan:** BAB III perlu menjelaskan cara menggali kebutuhan (misalnya wawancara lanjutan dengan pengurus) karena sempro menyebut kebutuhan diperdalam di BAB III.
6. **Jumlah akhir test case:** 27 test case di atas adalah usulan awal.
7. **Lingkungan deploy:** lokal atau hosting sementara untuk keperluan pengujian.
