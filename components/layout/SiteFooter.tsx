import Link from 'next/link';
import { BrandLogo } from '@/components/BrandMark';
import { buildEmailUrl, buildWhatsAppUrl } from '@/lib/data/public-queries';
import type { Program, SiteContentKontak, SiteContentProfil } from '@/lib/types';
import { t } from '@/lib/i18n';
import type { Locale } from '@/lib/preferences';
import { BINTANG_FULL_NAME } from '@/lib/brand';

interface SiteFooterProps {
  kontak: SiteContentKontak;
  profil: SiteContentProfil;
  programs: Program[];
  locale: Locale;
}

export function SiteFooter({ kontak, profil, programs, locale }: SiteFooterProps) {
  const waHref = buildWhatsAppUrl(
    kontak.whatsapp_tautan,
    'Halo pengurus PKBM Bintang, saya ingin menanyakan informasi pendaftaran.'
  );
  const emailHref = buildEmailUrl(kontak.email, 'Informasi PKBM Bintang');
  const programNames = programs.map((p) => p.nama).join(', ');
  const description = t(locale, 'footerDescription')
    .replace('{programs}', programNames)
    .replace('{curriculum}', profil.kurikulum)
    .replace('{district}', profil.kecamatan)
    .replace('{regency}', profil.kabupaten);

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#102a20] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute right-0 -top-32 h-80 w-80 rounded-full bg-hijau/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16 xl:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <BrandLogo size="md" />
              <div>
                <p className="font-sans text-xl font-extrabold uppercase tracking-[0.04em] text-white">
                  {profil.nama_lembaga}
                </p>
                <p className="mt-1 max-w-[42ch] text-[10px] font-semibold uppercase leading-relaxed tracking-[0.12em] text-white/65">
                  {BINTANG_FULL_NAME}
                </p>
                <p className="mt-1 text-xs font-medium text-white/60">{profil.yayasan}</p>
              </div>
            </div>
            <p className="mt-5 max-w-[52ch] text-sm leading-7 text-white/75">{description}</p>
            <p className="mt-4 text-xs font-medium text-white/55">
              NPSN <span className="tabular-nums text-white">{profil.npsn}</span> · {t(locale, 'footerAccreditation')}{' '}
              <span className="text-white">{profil.akreditasi}</span>
            </p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-serif text-lg font-semibold text-white">{t(locale, 'footerInfoLinks')}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/profil" className="text-white/70 transition-colors hover:text-emas">
                  {t(locale, 'footerInstitutionProfile')}
                </Link>
              </li>
              <li>
                <Link href="/program" className="text-white/70 transition-colors hover:text-emas">
                  {t(locale, 'footerEqualityPrograms')}
                </Link>
              </li>
              <li>
                <Link href="/berita" className="text-white/70 transition-colors hover:text-emas">
                  {t(locale, 'footerLatestNews')}
                </Link>
              </li>
              <li>
                <Link href="/kegiatan" className="text-white/70 transition-colors hover:text-emas">
                  {t(locale, 'footerActivities')}
                </Link>
              </li>
              <li>
                <Link
                  href="/pendaftaran/informasi"
                  className="text-white/70 transition-colors hover:text-emas"
                >
                  {t(locale, 'footerRegistrationInfo')}
                </Link>
              </li>
              <li>
                <Link href="/daftar" className="font-semibold text-emerald-300 transition-colors hover:text-emas">
                  {t(locale, 'footerPreRegister')}
                </Link>
              </li>
              <li>
                <Link href="/daftar/cek-status" className="text-white/70 transition-colors hover:text-emas">
                  {t(locale, 'footerCheckStatus')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h2 className="font-serif text-lg font-semibold text-white">{t(locale, 'footerOfficeContact')}</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="text-xs font-medium text-white/50">{t(locale, 'footerAddress')}</dt>
                <dd className="mt-1 text-white/75">{kontak.alamat}</dd>
              </div>
              {waHref && (
                <div>
                  <dt className="text-xs font-medium text-white/50">{t(locale, 'footerManagerWhatsapp')}</dt>
                  <dd>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-emerald-300 underline underline-offset-4 hover:text-emas"
                    >
                      {kontak.nomor_whatsapp}
                    </a>
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs font-medium text-white/50">{t(locale, 'footerManagerEmail')}</dt>
                <dd className="text-white/75">
                  {emailHref ? (
                    <a href={emailHref} className="font-medium underline underline-offset-4 hover:text-emas">
                      {kontak.email}
                    </a>
                  ) : (
                    kontak.email
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-white/50">{t(locale, 'footerInstagram')}</dt>
                <dd className="text-white/75">
                  {kontak.instagram_url && /^https?:\/\//i.test(kontak.instagram_url) ? (
                    <a
                      href={kontak.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium underline underline-offset-4 hover:text-emas"
                    >
                      {kontak.instagram}
                    </a>
                  ) : (
                    kontak.instagram
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-white/50">{t(locale, 'footerTiktok')}</dt>
                <dd className="text-white/75">
                  {kontak.tiktok_url && /^https?:\/\//i.test(kontak.tiktok_url) ? (
                    <a
                      href={kontak.tiktok_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium underline underline-offset-4 hover:text-emas"
                    >
                      {kontak.tiktok}
                    </a>
                  ) : (
                    kontak.tiktok
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/50">
          <p>
            © {new Date().getFullYear()} {profil.nama_lembaga} {profil.kecamatan},{' '}
            {profil.kabupaten}.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/kontak" className="underline underline-offset-4 hover:text-white">
              {t(locale, 'footerContactPage')}
            </Link>
            <Link
              href="/login"
              data-testid="footer-admin-login"
              className="underline underline-offset-4 hover:text-white"
            >
              {t(locale, 'footerAdminLogin')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
