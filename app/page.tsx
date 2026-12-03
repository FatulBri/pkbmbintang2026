import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { PhotoPlaceholder } from '@/components/PhotoPlaceholder';
import {
  buildWhatsAppUrl,
  formatTanggalIndonesia,
  getActivities,
  getBerandaContent,
  getInfoPendaftaranContent,
  getKontakContent,
  getProfilContent,
  getPrograms,
  getPublishedNews,
} from '@/lib/data/public-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Beranda | PKBM Bintang Kabupaten Tangerang',
  description:
    'Website resmi PKBM Bintang Kecamatan Tigaraksa, Kabupaten Tangerang. Informasi program Paket A, Paket B, Paket C IPS, berita, kegiatan, dan pra-pendaftaran satu pintu.',
};

export default async function HomePage() {
  const [beranda, profil, programs, newsPage, activities, infoPendaftaran, kontak] =
    await Promise.all([
      getBerandaContent(),
      getProfilContent(),
      getPrograms(),
      getPublishedNews(1, 3),
      getActivities(3),
      getInfoPendaftaranContent(),
      getKontakContent(),
    ]);

  const waHref = buildWhatsAppUrl(
    kontak.whatsapp_tautan,
    'Halo pengurus PKBM Bintang, saya ingin menanyakan informasi program dan pendaftaran.'
  );

  const stepBgClasses = ['bg-hijau', 'bg-ungu', 'bg-merah'];

  return (
    <PublicShell>
      {/* 1. Bagian Hero Rata Kiri (seluruh teks dapat diubah melalui site_content 'beranda') */}
      <section className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-ungu">
                {profil.nama_lembaga} · NPSN {profil.npsn} · {profil.kecamatan}
              </p>
              <h1 className="mt-3 font-serif text-3xl font-semibold sm:text-5xl">
                {beranda.judul_hero}
              </h1>
              <p className="mt-4 max-w-[68ch] text-tinta">{beranda.subjudul_hero}</p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <Link
                  href="/daftar"
                  data-testid="hero-cta-daftar"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] bg-hijau px-6 py-3 text-base font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                >
                  {beranda.teks_tombol_utama}
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="hero-cta-whatsapp"
                  className="inline-flex min-h-[44px] items-center text-base font-medium text-ungu underline underline-offset-4 transition-colors duration-150 hover:text-hijau"
                >
                  {beranda.teks_tautan_wa}
                </a>
              </div>

              <dl className="mt-10 grid grid-cols-1 border-t border-garis pt-6 sm:grid-cols-3 sm:gap-6">
                <div>
                  <dt className="text-xs font-medium text-tinta-redup">Naungan Yayasan</dt>
                  <dd className="mt-1 text-sm font-semibold text-tinta">{profil.yayasan}</dd>
                </div>
                <div className="mt-4 sm:mt-0">
                  <dt className="text-xs font-medium text-tinta-redup">Akreditasi Program</dt>
                  <dd className="mt-1 text-sm font-semibold text-tinta">
                    Terakreditasi {profil.akreditasi}
                  </dd>
                </div>
                <div className="mt-4 sm:mt-0">
                  <dt className="text-xs font-medium text-tinta-redup">Kurikulum</dt>
                  <dd className="mt-1 text-sm font-semibold text-tinta">{profil.kurikulum}</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-5">
              <PhotoPlaceholder
                src={beranda.foto_hero}
                alt="kegiatan belajar warga belajar PKBM Bintang Tigaraksa"
                caption={beranda.foto_hero_keterangan}
                aspectRatio="4/3"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Daftar Program Bernomor */}
      <section className="border-b border-garis bg-kertas-gelap py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-ungu">Program Kesetaraan</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">
                {beranda.judul_bagian_program}
              </h2>
            </div>
            <Link
              href="/program"
              data-testid="home-link-semua-program"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
            >
              <span>Lihat semua program</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 border-t-2 border-hijau bg-kertas px-5 sm:px-6">
            {programs.map((program, idx) => (
              <article
                key={program.id}
                className="grid grid-cols-1 items-start gap-3 border-b border-garis py-6 sm:grid-cols-12 sm:gap-6"
              >
                <div className="font-serif text-2xl font-semibold tabular-nums text-hijau sm:col-span-2">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div className="sm:col-span-7">
                  <h3 className="font-serif text-xl font-semibold text-tinta">{program.nama}</h3>
                  <p className="mt-1 text-xs font-semibold text-ungu">
                    {program.jenjang} · Akreditasi {program.akreditasi} · {program.kurikulum}
                  </p>
                  <p className="mt-2 max-w-[68ch] text-sm text-tinta">{program.deskripsi}</p>
                </div>
                <div className="sm:col-span-3 sm:text-right">
                  <Link
                    href={`/program/${program.slug}`}
                    className="inline-flex min-h-[44px] items-center text-sm font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
                  >
                    Detail program
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Alur Pendaftaran 1-2-3 */}
      <section className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-ungu">Alur Pendaftaran</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">
                {beranda.judul_bagian_alur}
              </h2>
              <p className="mt-3 text-sm text-tinta-redup">{infoPendaftaran.ringkasan}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-5 py-2.5 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                >
                  Isi formulir sekarang
                </Link>
                <Link
                  href="/pendaftaran/informasi"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-ungu px-5 py-2.5 text-sm font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas"
                >
                  Lihat syarat lengkap
                </Link>
              </div>
            </div>

            <ol className="divide-y divide-garis border-y border-garis lg:col-span-8">
              {infoPendaftaran.alur.map((step, index) => (
                <li
                  key={step.langkah}
                  className="grid grid-cols-1 items-start gap-4 py-6 sm:grid-cols-12"
                >
                  <div className="sm:col-span-2">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-[4px] font-serif text-xl font-semibold tabular-nums text-kertas ${
                        stepBgClasses[index % stepBgClasses.length]
                      }`}
                    >
                      {step.langkah}
                    </span>
                  </div>
                  <div className="sm:col-span-10">
                    <h3 className="font-serif text-xl font-semibold text-tinta">{step.judul}</h3>
                    <p className="mt-1.5 max-w-[68ch] text-sm text-tinta">{step.deskripsi}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 4. Berita & Kegiatan Terbaru */}
      <section className="border-b border-garis bg-kertas-gelap py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Berita Terbaru */}
            <div className="lg:col-span-6">
              <div className="flex items-baseline justify-between gap-4 border-b-2 border-ungu pb-3">
                <h2 className="font-serif text-2xl font-semibold text-tinta">Berita Terbaru</h2>
                <Link
                  href="/berita"
                  data-testid="home-link-semua-berita"
                  className="text-sm font-semibold text-ungu underline underline-offset-4 hover:text-hijau"
                >
                  Semua berita
                </Link>
              </div>

              <ul className="divide-y divide-garis bg-kertas px-5">
                {newsPage.items.map((item) => (
                  <li key={item.id} className="py-5">
                    <p className="text-xs font-medium text-tinta-redup">
                      {formatTanggalIndonesia(item.tanggal_terbit)} · {item.penulis_nama}
                    </p>
                    <h3 className="mt-1.5 font-serif text-lg font-semibold text-tinta">
                      <Link
                        href={`/berita/${item.slug}`}
                        className="hover:text-hijau hover:underline"
                      >
                        {item.judul}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-sm text-tinta-redup">{item.ringkasan}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kegiatan Terbaru */}
            <div className="lg:col-span-6">
              <div className="flex items-baseline justify-between gap-4 border-b-2 border-merah pb-3">
                <h2 className="font-serif text-2xl font-semibold text-tinta">Kegiatan Terbaru</h2>
                <Link
                  href="/kegiatan"
                  data-testid="home-link-semua-kegiatan"
                  className="text-sm font-semibold text-merah underline underline-offset-4 hover:text-hijau"
                >
                  Semua kegiatan
                </Link>
              </div>

              <ul className="divide-y divide-garis bg-kertas px-5">
                {activities.map((item) => (
                  <li key={item.id} className="py-5">
                    <p className="text-xs font-medium text-tinta-redup">
                      {formatTanggalIndonesia(item.tanggal)} · {item.lokasi}
                    </p>
                    <h3 className="mt-1.5 font-serif text-lg font-semibold text-tinta">
                      <Link
                        href={`/kegiatan/${item.slug}`}
                        className="hover:text-hijau hover:underline"
                      >
                        {item.judul}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-sm text-tinta-redup">{item.deskripsi}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Kontak dan Lokasi */}
      <section className="bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="border border-garis border-t-2 border-t-hijau bg-kertas p-6 sm:p-8">
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-sm font-semibold text-ungu">Kontak &amp; Lokasi</p>
                <h2 className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">
                  Hubungi Pengurus {profil.nama_lembaga}
                </h2>
                <dl className="mt-6 space-y-4 text-sm">
                  <div>
                    <dt className="font-semibold text-tinta">Alamat Sekretariat</dt>
                    <dd className="mt-1 flex items-start gap-2 text-tinta-redup">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-merah" />
                      <span>{kontak.alamat}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-tinta">Jam Layanan</dt>
                    <dd className="mt-1 text-tinta-redup">{kontak.jam_layanan}</dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-col items-start gap-3 border-t border-garis pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <p className="text-sm font-semibold text-tinta">Layanan WhatsApp Pengurus</p>
                <p className="text-sm text-tinta-redup">{kontak.nomor_whatsapp}</p>
                <div className="mt-2 flex flex-wrap gap-3">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="home-whatsapp-link"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-5 py-2.5 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                  >
                    Chat WhatsApp Pengurus
                  </a>
                  <Link
                    href="/kontak"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-ungu px-5 py-2.5 text-sm font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas"
                  >
                    Detail kontak &amp; peta
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
