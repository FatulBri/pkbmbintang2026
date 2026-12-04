import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { BintangMonument3D } from '@/components/three/BintangMonument3D';
import { InteractiveProgramSection } from '@/components/home/InteractiveProgramSection';
import { InteractiveAlurSteps } from '@/components/home/InteractiveAlurSteps';
import { BINTANG_FULL_NAME } from '@/lib/brand';
import { buildGoogleMapsEmbedUrl } from '@/lib/google-maps';
import { getUserPreferences } from '@/lib/i18n-server';
import { formatDateForLocale, t } from '@/lib/i18n';
import {
  buildEmailUrl,
  buildWhatsAppUrl,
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
  const [{ locale }, beranda, profil, programs, newsPage, activities, infoPendaftaran, kontak] =
    await Promise.all([
      getUserPreferences(),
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
  const emailHref = buildEmailUrl(kontak.email, 'Informasi program dan pendaftaran PKBM Bintang');
  const contactHref = waHref ?? emailHref;
  const safeMapUrl =
    kontak.peta_url && /^https?:\/\//i.test(kontak.peta_url) ? kontak.peta_url : null;
  const mapEmbedUrl = buildGoogleMapsEmbedUrl(
    `${profil.nama_lembaga}, ${profil.kecamatan}`,
    locale
  );

  return (
    <PublicShell>
      <section className="relative isolate overflow-hidden bg-[#102a20] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-hijau/40 blur-3xl" />
          <div className="absolute -bottom-48 right-0 h-[34rem] w-[34rem] rounded-full bg-ungu/20 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_38%,rgba(255,255,255,0.08),transparent_48%)]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-16 lg:px-8 lg:pb-14 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="border-l-2 border-emas pl-4">
                <p className="font-sans text-xl font-extrabold uppercase tracking-[0.1em] text-white sm:text-2xl">
                  {profil.nama_lembaga}
                </p>
                <p className="mt-1 max-w-[48ch] text-[10px] font-semibold uppercase leading-relaxed tracking-[0.12em] text-emerald-100/75 sm:text-xs">
                  {BINTANG_FULL_NAME}
                </p>
              </div>
              <p className="mt-7 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-200/75">
                {locale === 'en' ? 'Official equality education' : 'Pendidikan kesetaraan resmi'}
              </p>
              <h1 className="mt-3 max-w-[15ch] font-serif text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl">
                {beranda.judul_hero}
              </h1>
              <p className="mt-5 max-w-[58ch] text-base leading-7 text-white/75 sm:text-lg sm:leading-8">
                {beranda.subjudul_hero}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/daftar"
                  data-testid="hero-cta-daftar"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-emas px-6 py-3 text-sm font-bold text-[#102a20] shadow-lg shadow-black/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-300 hover:shadow-xl"
                >
                  {beranda.teks_tombol_utama}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {contactHref && (
                  <a
                    href={contactHref}
                    target={waHref ? '_blank' : undefined}
                    rel={waHref ? 'noopener noreferrer' : undefined}
                    data-testid="hero-cta-whatsapp"
                    className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:border-white/50 hover:bg-white/10"
                  >
                    {waHref
                      ? beranda.teks_tautan_wa
                      : locale === 'en'
                        ? 'Contact by email'
                        : 'Hubungi lewat email'}
                  </a>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/60">
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-300" />
                  {profil.kecamatan}, {profil.kabupaten}
                </span>
                <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-white/35 sm:block" />
                <span>NPSN {profil.npsn}</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-2xl rounded-[28px] border border-white/20 bg-[#eff3ef] p-1.5 shadow-[0_30px_90px_rgba(0,0,0,0.32)] sm:rounded-[32px] sm:p-2">
                <div className="pointer-events-none absolute -right-3 -top-3 z-10 rounded-2xl border border-white/80 bg-white/95 px-4 py-2.5 text-xs font-semibold text-tinta shadow-lg sm:-right-5 sm:top-8">
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-tinta-redup">
                    {t(locale, 'homeProgramAccreditation')}
                  </span>
                  <span className="mt-0.5 block text-sm text-hijau">
                    {locale === 'en' ? `Accredited ${profil.akreditasi}` : `Terakreditasi ${profil.akreditasi}`}
                  </span>
                </div>
                <div className="overflow-hidden rounded-[24px] sm:rounded-[28px]">
                  <BintangMonument3D programs={programs} />
                </div>
              </div>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-sm sm:mt-10 sm:grid-cols-3 sm:divide-x sm:divide-white/10 sm:gap-0 sm:p-0">
            <div className="col-span-2 rounded-xl px-3 py-3 sm:col-span-1 sm:rounded-none sm:px-5 sm:py-5">
              <dt className="text-xs font-medium text-white/55">{t(locale, 'homeFoundation')}</dt>
              <dd className="mt-1.5 text-sm font-semibold leading-snug text-white">
                {profil.yayasan}
              </dd>
            </div>
            <div className="rounded-xl bg-white/[0.04] px-3 py-3 sm:rounded-none sm:bg-transparent sm:px-5 sm:py-5">
              <dt className="text-xs font-medium text-white/55">{t(locale, 'homeProgramAccreditation')}</dt>
              <dd className="mt-1.5 text-sm font-semibold text-white">
                {locale === 'en' ? `Accredited ${profil.akreditasi}` : `Terakreditasi ${profil.akreditasi}`}
              </dd>
            </div>
            <div className="rounded-xl bg-white/[0.04] px-3 py-3 sm:rounded-none sm:bg-transparent sm:px-5 sm:py-5">
              <dt className="text-xs font-medium text-white/55">{t(locale, 'homeCurriculum')}</dt>
              <dd className="mt-1.5 text-sm font-semibold text-white">{profil.kurikulum}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 2. Daftar Program Bernomor */}
      <section className="border-b border-garis/70 bg-kertas-gelap py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-hijau">{t(locale, 'homeProgramSection')}</p>
              <h2 className="mt-2 max-w-[24ch] font-serif text-3xl font-semibold sm:text-4xl">
                {beranda.judul_bagian_program}
              </h2>
            </div>
            <Link
              href="/program"
              data-testid="home-link-semua-program"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-garis bg-kertas px-4 text-sm font-semibold text-tinta transition-colors hover:border-hijau hover:text-hijau"
            >
              <span>{t(locale, 'homeAllPrograms')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <InteractiveProgramSection programs={programs} locale={locale} />
        </div>
      </section>

      {/* 3. Alur Pendaftaran 1-2-3 */}
      <section className="border-b border-garis/70 bg-kertas py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="self-start rounded-3xl bg-[#102a20] p-6 text-white shadow-xl shadow-[#102a20]/10 sm:p-8 lg:sticky lg:top-28 lg:col-span-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">{t(locale, 'homeRegistrationFlow')}</p>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-white sm:text-4xl">
                {beranda.judul_bagian_alur}
              </h2>
              <p className="mt-4 text-sm leading-7 text-white/70">{infoPendaftaran.ringkasan}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-emas px-5 py-2.5 text-sm font-bold text-[#102a20] transition-colors duration-150 hover:bg-amber-300"
                >
                  {t(locale, 'homeFillNow')}
                </Link>
                <Link
                  href="/pendaftaran/informasi"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/10"
                >
                  {t(locale, 'homeFullRequirements')}
                </Link>
              </div>
            </div>

            <InteractiveAlurSteps
              steps={infoPendaftaran.alur}
              syarat={infoPendaftaran.syarat}
              jadwal={infoPendaftaran.jadwal_pendaftaran}
              locale={locale}
            />
          </div>
        </div>
      </section>

      {/* 4. Berita & Kegiatan Terbaru */}
      <section className="border-b border-garis/70 bg-kertas-gelap py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Berita Terbaru */}
            <div className="lg:col-span-6">
              <div className="flex items-baseline justify-between gap-4 border-b border-garis pb-4">
                <h2 className="font-serif text-2xl font-semibold text-tinta sm:text-3xl">{t(locale, 'homeLatestNews')}</h2>
                <Link
                  href="/berita"
                  data-testid="home-link-semua-berita"
                  className="text-sm font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
                >
                  {t(locale, 'homeAllNews')}
                </Link>
              </div>

              <ul className="mt-4 grid grid-cols-1 gap-4">
                {newsPage.items.map((item) => (
                  <li key={item.id} className="rounded-2xl border border-garis bg-kertas p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-6">
                    <p className="text-xs font-semibold uppercase tracking-wide text-hijau">
                      {formatDateForLocale(item.tanggal_terbit ?? '', locale)} · {item.penulis_nama}
                    </p>
                    <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-tinta">
                      <Link
                        href={`/berita/${item.slug}`}
                        className="hover:text-hijau hover:underline"
                      >
                        {item.judul}
                      </Link>
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-tinta-redup">{item.ringkasan}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kegiatan Terbaru */}
            <div className="lg:col-span-6">
              <div className="flex items-baseline justify-between gap-4 border-b border-garis pb-4">
                <h2 className="font-serif text-2xl font-semibold text-tinta sm:text-3xl">{t(locale, 'homeLatestActivities')}</h2>
                <Link
                  href="/kegiatan"
                  data-testid="home-link-semua-kegiatan"
                  className="text-sm font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
                >
                  {t(locale, 'homeAllActivities')}
                </Link>
              </div>

              <ul className="mt-4 grid grid-cols-1 gap-4">
                {activities.map((item) => (
                  <li key={item.id} className="rounded-2xl border border-garis bg-kertas p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-6">
                    <p className="text-xs font-semibold uppercase tracking-wide text-ungu">
                      {formatDateForLocale(item.tanggal, locale)} · {item.lokasi}
                    </p>
                    <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-tinta">
                      <Link
                        href={`/kegiatan/${item.slug}`}
                        className="hover:text-hijau hover:underline"
                      >
                        {item.judul}
                      </Link>
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-tinta-redup">{item.deskripsi}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Kontak dan Lokasi */}
      <section className="border-t border-garis/70 bg-kertas py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
            <section className="overflow-hidden rounded-3xl border border-garis bg-kertas shadow-sm">
              <div className="flex items-start justify-between gap-4 border-b border-garis p-5 sm:p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-hijau">
                    {t(locale, 'contactMap')}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-tinta">
                    {kontak.peta_label}
                  </h2>
                  <p className="mt-1.5 text-sm text-tinta-redup">
                    {profil.kecamatan}, {profil.kabupaten}, {profil.provinsi}
                  </p>
                </div>
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-hijau/10 text-hijau">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>

              {safeMapUrl ? (
                <div className="aspect-[4/3] w-full overflow-hidden bg-kertas-gelap sm:aspect-[16/10]">
                  <iframe
                    title={t(locale, 'contactMap')}
                    src={mapEmbedUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-kertas-gelap p-6 text-center sm:aspect-[16/10]">
                  <MapPin className="h-8 w-8 text-hijau" aria-hidden="true" />
                  <p className="mt-3 max-w-sm text-sm text-tinta-redup">
                    {t(locale, 'contactMapUnavailable')}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-garis p-5 sm:p-6">
                <p className="max-w-[42ch] text-sm leading-6 text-tinta-redup">
                  {kontak.alamat}
                </p>
                {safeMapUrl && (
                  <a
                    href={safeMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="home-map-link"
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-hijau px-4 py-2 text-sm font-semibold text-kertas transition-colors hover:bg-hijau-gelap"
                  >
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    {t(locale, 'contactOpenMaps')}
                  </a>
                )}
              </div>
            </section>

            <section className="flex flex-col justify-center rounded-3xl border border-garis bg-kertas p-6 shadow-sm sm:p-8 lg:p-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-hijau">{t(locale, 'homeContactLocation')}</p>
                <h2 className="mt-3 max-w-[22ch] font-serif text-3xl font-semibold sm:text-4xl">
                  {t(locale, 'homeContactManager')} {profil.nama_lembaga}
                </h2>
              </div>

              <dl className="mt-7 space-y-5 text-sm">
                <div>
                  <dt className="font-semibold text-tinta">{t(locale, 'homeAddress')}</dt>
                  <dd className="mt-2 flex items-start gap-2 leading-7 text-tinta-redup">
                    <MapPin className="mt-1 h-4 w-4 shrink-0 text-hijau" />
                    <span>{kontak.alamat}</span>
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-tinta">{t(locale, 'homeServiceHours')}</dt>
                  <dd className="mt-2 leading-7 text-tinta-redup">{kontak.jam_layanan}</dd>
                </div>
              </dl>

              <div className="mt-7 rounded-2xl bg-kertas-gelap p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-tinta-redup">
                  {waHref ? t(locale, 'homeWhatsappService') : t(locale, 'homeEmailManager')}
                </p>
                <p className="min-w-0 break-words font-serif text-2xl font-semibold text-tinta">
                  {waHref ? kontak.nomor_whatsapp : kontak.email}
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {contactHref && (
                    <a
                      href={contactHref}
                      target={waHref ? '_blank' : undefined}
                      rel={waHref ? 'noopener noreferrer' : undefined}
                      data-testid="home-whatsapp-link"
                      className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-hijau px-5 py-2.5 text-sm font-semibold text-kertas shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-hijau-gelap hover:shadow-md"
                    >
                      {waHref ? t(locale, 'homeWhatsappChat') : t(locale, 'homeEmailSend')}
                    </a>
                  )}
                  <Link
                    href="/kontak"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-garis bg-kertas px-5 py-2.5 text-sm font-semibold text-tinta transition-colors duration-150 hover:border-hijau hover:text-hijau"
                  >
                    {t(locale, 'homeContactDetails')}
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
