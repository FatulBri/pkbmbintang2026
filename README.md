# Sistem Informasi Web PKBM Bintang Kabupaten Tangerang

Prototipe sistem informasi satu pintu dan formulir pra-pendaftaran untuk **PKBM Bintang** (NPSN `P9996858`, Kecamatan Tigaraksa, Kabupaten Tangerang, di bawah naungan Yayasan Bina Insan Ma'rif Tigaraksa).

Sumber kebenaran fungsional: [`docs/PRD.md`](docs/PRD.md).  
Catatan pertanyaan terbuka & daftar data `[ISI DATA RESMI]`: [`docs/OPEN_QUESTIONS.md`](docs/OPEN_QUESTIONS.md).

## Teknologi yang Digunakan

- **Frontend & Server Routes**: Next.js (App Router) + TypeScript + Tailwind CSS v4
- **Basis Data, Auth, Storage & RLS**: Supabase (PostgreSQL)
- **Pengujian E2E**: Playwright (`tests/e2e/`)

## Struktur Direktori Utama

- `app/`: Rute App Router halaman publik (`/`, `/profil`, `/program`, `/berita`, `/kegiatan`, `/pendaftaran/informasi`, `/kontak`, `/daftar`, `/daftar/konfirmasi`, `/styleguide`), autentikasi (`/login`), panel pengelola terproteksi (`/admin`, `/admin/berita`, `/admin/kegiatan`, `/admin/pendaftar`, `/admin/konten`, `/admin/akun`, `/admin/basis-pengetahuan`, `/admin/log-chatbot`), dan API Route (`/api/registrations`, `/api/chat`, `/api/auth/*`, `/api/admin/*`).
- `components/`: Komponen tata letak (`SiteHeader`, `SiteFooter`, `PublicShell`), widget asisten informasi (`ChatWidget`), logo (`BrandMark`), bingkai foto (`PhotoPlaceholder`), formulir pendaftaran (`RegistrationForm`), autentikasi (`LoginForm`), dan modul panel admin (`AdminShell`, `NewsManager`, `ActivitiesManager`, `ContentManager`, `RegistrationsManager`, `TutorsManager`, `KnowledgeManager`, `ChatLogsViewer`).
- `lib/`: Klien Supabase server/admin, layanan chatbot & guardrail biaya (`lib/chatbot/`), query data publik & admin, pembantu sesi & RBAC (`lib/auth/`), tipe TypeScript, dan skema validasi Zod.
- `supabase/`: Migrasi skema SQL + Row Level Security (`supabase/migrations/`) dan data awal (`supabase/seed.sql`).
- `tests/`: Konfigurasi dan ruang kerja suite Playwright.
- `docs/`: `PRD.md` dan `OPEN_QUESTIONS.md`.

## Langkah Instalasi

1. Pastikan Node.js 20+ terpasang, lalu pasang seluruh dependensi:

   ```bash
   npm install
   ```

2. Salin templat variabel lingkungan:

   ```bash
   cp .env.example .env.local
   ```

   Isi `.env.local` dengan URL proyek Supabase, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY`. Jangan pernah menyimpan kunci rahasia ke dalam repositori Git.

## Menjalankan Supabase Lokal, Migrasi, dan Seed Data

Jika menggunakan **Supabase CLI** secara lokal:

1. Inisialisasi dan jalankan stack Supabase lokal (Docker wajib aktif):

   ```bash
   npx supabase start
   ```

2. Jalankan migrasi skema tabel dan kebijakan Row Level Security:

   ```bash
   npx supabase db reset
   ```

   Atau terapkan file migrasi dan seed secara manual melalui **SQL Editor** di proyek Supabase Cloud Anda dengan urutan:
   1. `supabase/migrations/202612020001_initial_schema.sql`
   2. `supabase/migrations/202612020002_profiles_email.sql`
   3. `supabase/migrations/202612020003_knowledge_public_read.sql`
   4. `supabase/migrations/202612040001_official_school_profile_contact.sql`
   5. `supabase/migrations/202612040002_update_contact_map_url.sql`
   6. `supabase/migrations/202612040003_established_year_2020.sql`
   7. `supabase/migrations/202612040004_profile_photo_caption.sql`
   8. `supabase/migrations/202612040005_profile_vision_mission.sql`
   9. `supabase/seed.sql`

   Untuk database yang sudah berisi data, terapkan hanya migration baru yang belum pernah dijalankan. Jangan jalankan ulang `supabase/seed.sql` pada database aktif karena seed mengisi ulang konten awal.

3. Buat akun **Admin** pertama di Supabase Auth (Authentication → Users → Add User), lalu daftarkan profilnya di `public.profiles` melalui SQL Editor:

   ```sql
   insert into public.profiles (id, nama, email, peran, aktif)
   values ('<UUID_USER_AUTH>', 'Pengurus Admin PKBM Bintang', 'admin@pkbmbintang.sch.id', 'admin', true);
   ```

   Setelah login sebagai Admin di `/login`, Anda dapat menambahkan dan mengelola akun **Tutor** langsung melalui menu **Akun Tutor** (`/admin/akun`).

> Catatan: Ketika variabel lingkungan Supabase belum dikonfigurasi pada pratinjau lokal, aplikasi menampilkan halaman publik memakai data awal yang identik dengan `supabase/seed.sql` serta menyediakan pengaturan akun uji awal di `/login` agar panel admin dapat diuji langsung di peramban. Jika Supabase sudah dikonfigurasi tetapi belum dapat diakses atau migrasinya belum siap, pengiriman dan pengecekan pendaftaran menampilkan gangguan sementara; data tidak dianggap tersimpan di database atau disamarkan sebagai data pratinjau.

## Menjalankan Aplikasi

Mode pengembangan (port `3000`):

```bash
npm run dev
```

Pemeriksaan TypeScript dan build produksi:

```bash
npm run lint
npm run build
npm run start
```

## Pengujian Otomatis Playwright (Mode Uji Chatbot)

Konfigurasi awal tersedia di `playwright.config.ts` untuk peramban Chromium, Firefox, dan WebKit pada viewport `1366x768` dan `390x844`. Untuk menjalankan alur chatbot secara deterministik saat pengujian E2E, aktifkan `CHATBOT_TEST_MODE="true"` pada lingkungan server uji. Atribut `data-testid` telah disematkan pada kontrol navigasi, konten publik, widget chatbot (`chat-*`), formulir pra-pendaftaran (`form-reg-*`, `error-*`), halaman konfirmasi (`reg-confirm-ref`), halaman login (`login-*`), serta seluruh kontrol Panel Admin (`admin-*`, `news-*`, `activity-*`, `content-*`, `reg-*`, `tutor-*`, `kb-*`, `log-*`).
