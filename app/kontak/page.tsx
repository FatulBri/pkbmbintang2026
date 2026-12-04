import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock3, ExternalLink, Instagram, Mail, MapPin, Music2, Phone } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import {
  buildEmailUrl,
  buildWhatsAppUrl,
  getKontakContent,
  getProfilContent,
} from '@/lib/data/public-queries';
import { buildGoogleMapsEmbedUrl } from '@/lib/google-maps';
import { getUserPreferences } from '@/lib/i18n-server';
import { t } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kontak',
  description:
    'Alamat sekretariat, email, akun Instagram, dan lokasi PKBM Bintang di Kecamatan Tigaraksa, Kabupaten Tangerang.',
};

export default async function KontakPage() {
  const [kontak, profil, { locale }] = await Promise.all([
    getKontakContent(),
    getProfilContent(),
    getUserPreferences(),
  ]);
  const waHref = buildWhatsAppUrl(
    kontak.whatsapp_tautan,
    'Halo pengurus PKBM Bintang, saya ingin menanyakan informasi lembaga dan pendaftaran.'
  );
  const emailHref = buildEmailUrl(kontak.email, 'Informasi PKBM Bintang');

  const safeInstagramUrl =
    kontak.instagram_url && /^https?:\/\//i.test(kontak.instagram_url)
      ? kontak.instagram_url
      : null;
  const safeTiktokUrl =
    kontak.tiktok_url && /^https?:\/\//i.test(kontak.tiktok_url) ? kontak.tiktok_url : null;

  const safeMapUrl =
    kontak.peta_url && /^https?:\/\//i.test(kontak.peta_url) ? kontak.peta_url : null;
  const mapEmbedUrl = buildGoogleMapsEmbedUrl(
    `${profil.nama_lembaga}, ${profil.kecamatan}`,
    locale
  );

  return (
    <PublicShell>
      <section className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-ungu">{t(locale, 'contactLabel')}</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Kontak &amp; Lokasi {profil.nama_lembaga}
          </h1>
          <p className="mt-4 max-w-[68ch] text-tinta-redup">
            {t(locale, 'contactIntro')}
          </p>
        </div>
      </section>

      <section className="bg-kertas-gelap py-12 sm:py-16">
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
                    data-testid="contact-map-link"
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-hijau px-4 py-2 text-sm font-semibold text-kertas transition-colors hover:bg-hijau-gelap"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    {t(locale, 'contactOpenMaps')}
                  </a>
                )}
              </div>
            </section>

            <section className="rounded-3xl border border-garis bg-kertas p-5 shadow-sm sm:p-7 lg:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-hijau">
                {t(locale, 'contactLabel')}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-tinta">
                {t(locale, 'contactOfficial')}
              </h2>

              <dl className="mt-6 space-y-3">
                <div className="flex gap-4 rounded-2xl border border-garis bg-kertas p-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-garis text-hijau">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold text-tinta-redup">{t(locale, 'homeAddress')}</dt>
                    <dd className="mt-1 text-sm leading-6 text-tinta">{kontak.alamat}</dd>
                  </div>
                </div>

                {waHref && (
                  <div className="flex gap-4 rounded-2xl border border-garis bg-kertas p-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-garis text-hijau">
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-xs font-semibold text-tinta-redup">{t(locale, 'footerManagerWhatsapp')}</dt>
                      <dd className="mt-1">
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid="contact-whatsapp-link"
                          className="text-sm font-semibold text-tinta underline underline-offset-4 hover:text-hijau"
                        >
                          {kontak.nomor_whatsapp}
                        </a>
                      </dd>
                    </div>
                  </div>
                )}

                <div className="flex gap-4 rounded-2xl border border-garis bg-kertas p-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-garis text-hijau">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold text-tinta-redup">{t(locale, 'footerManagerEmail')}</dt>
                    <dd className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="break-all text-sm text-tinta">{kontak.email}</span>
                      {emailHref && (
                        <a
                          href={emailHref}
                          className="text-sm font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
                        >
                          {t(locale, 'contactSendEmail')}
                        </a>
                      )}
                    </dd>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex min-w-0 gap-3 rounded-2xl border border-garis bg-kertas p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-garis text-ungu">
                      <Instagram className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-xs font-semibold text-tinta-redup">{t(locale, 'footerInstagram')}</dt>
                      <dd className="mt-1 truncate text-sm font-medium text-tinta">
                        {safeInstagramUrl ? (
                          <a href={safeInstagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-hijau">
                            {kontak.instagram}
                          </a>
                        ) : (
                          kontak.instagram
                        )}
                      </dd>
                    </div>
                  </div>
                  <div className="flex min-w-0 gap-3 rounded-2xl border border-garis bg-kertas p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-garis text-ungu">
                      <Music2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-xs font-semibold text-tinta-redup">{t(locale, 'footerTiktok')}</dt>
                      <dd className="mt-1 truncate text-sm font-medium text-tinta">
                        {safeTiktokUrl ? (
                          <a href={safeTiktokUrl} target="_blank" rel="noopener noreferrer" className="hover:text-hijau">
                            {kontak.tiktok}
                          </a>
                        ) : (
                          kontak.tiktok
                        )}
                      </dd>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 rounded-2xl border border-garis bg-kertas p-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-garis text-hijau">
                    <Clock3 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold text-tinta-redup">{t(locale, 'homeServiceHours')}</dt>
                    <dd className="mt-1 text-sm leading-6 text-tinta">{kontak.jam_layanan}</dd>
                  </div>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-garis pt-5">
                <p className="text-sm text-tinta-redup">{t(locale, 'contactRegisterFromHome')}</p>
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-hijau px-4 py-2 text-sm font-semibold text-hijau transition-colors hover:bg-hijau hover:text-kertas"
                >
                  {t(locale, 'navFillForm')}
                </Link>
              </div>
            </section>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
