import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicShell } from '@/components/layout/PublicShell';
import { PhotoPlaceholder } from '@/components/PhotoPlaceholder';
import { getProfilContent } from '@/lib/data/public-queries';
import { getUserPreferences } from '@/lib/i18n-server';
import { t } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Profil Lembaga',
  description:
    "Profil resmi PKBM Bintang (NPSN P9996858), sejarah singkat, visi misi, Yayasan Bina Insan Ma'rif Tigaraksa, legalitas, dan Kurikulum Merdeka.",
};

export default async function ProfilPage() {
  const [profil, { locale }] = await Promise.all([getProfilContent(), getUserPreferences()]);

  return (
    <PublicShell>
      <section className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-ungu">{t(locale, 'profileLabel')}</p>
              <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
                {profil.nama_lembaga} Kabupaten Tangerang
              </h1>
              <p className="mt-4 max-w-[68ch] text-tinta">{profil.sejarah}</p>
            </div>
            <div className="lg:col-span-5">
              <PhotoPlaceholder
                src={profil.foto_profil}
                alt={locale === 'en' ? 'PKBM Bintang office and learning space in Tigaraksa' : 'sekretariat dan ruang belajar PKBM Bintang Tigaraksa'}
                caption={profil.foto_profil_keterangan || 'Foto: sekretariat dan ruang belajar PKBM Bintang'}
                aspectRatio="4/3"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Identitas & Legalitas */}
      <section className="border-b border-garis bg-kertas-gelap py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-ungu">{t(locale, 'profileLegal')}</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                {t(locale, 'profileOfficialData')}
              </h2>
            </div>

            <div className="border border-garis border-t-2 border-t-hijau bg-kertas lg:col-span-8">
              <dl className="divide-y divide-garis">
                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12">
                  <dt className="text-sm font-semibold text-tinta-redup sm:col-span-4">
                    {t(locale, 'profileInstitutionName')}
                  </dt>
                  <dd className="text-sm font-semibold text-tinta sm:col-span-8">
                    {profil.nama_lembaga}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12">
                  <dt className="text-sm font-semibold text-tinta-redup sm:col-span-4">NPSN</dt>
                  <dd className="font-mono text-sm font-semibold tabular-nums text-tinta sm:col-span-8">
                    {profil.npsn}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12">
                  <dt className="text-sm font-semibold text-tinta-redup sm:col-span-4">
                    {t(locale, 'profileManagingFoundation')}
                  </dt>
                  <dd className="text-sm text-tinta sm:col-span-8">{profil.yayasan}</dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12">
                  <dt className="text-sm font-semibold text-tinta-redup sm:col-span-4">{t(locale, 'profileRegion')}</dt>
                  <dd className="text-sm text-tinta sm:col-span-8">
                    {profil.kecamatan}, {profil.kabupaten}, {profil.provinsi}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12">
                  <dt className="text-sm font-semibold text-tinta-redup sm:col-span-4">
                    {t(locale, 'profileInstitutionStatus')}
                  </dt>
                  <dd className="text-sm text-tinta sm:col-span-8">{profil.status_lembaga}</dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12">
                  <dt className="text-sm font-semibold text-tinta-redup sm:col-span-4">
                    {t(locale, 'profileAccreditation')}
                  </dt>
                  <dd className="text-sm font-semibold text-hijau sm:col-span-8">
                    {locale === 'en' ? `Rating ${profil.akreditasi}` : `Peringkat ${profil.akreditasi}`}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12">
                  <dt className="text-sm font-semibold text-tinta-redup sm:col-span-4">
                    {t(locale, 'programCurriculum')}
                  </dt>
                  <dd className="text-sm text-tinta sm:col-span-8">{profil.kurikulum}</dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12">
                  <dt className="text-sm font-semibold text-tinta-redup sm:col-span-4">
                    {t(locale, 'profileOperationalPermit')}
                  </dt>
                  <dd className="text-sm text-tinta sm:col-span-8">{profil.izin_operasional}</dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12">
                  <dt className="text-sm font-semibold text-tinta-redup sm:col-span-4">
                    {t(locale, 'profileEstablished')}
                  </dt>
                  <dd className="text-sm text-tinta sm:col-span-8">{profil.tahun_berdiri}</dd>
                </div>
                <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12">
                  <dt className="text-sm font-semibold text-tinta-redup sm:col-span-4">
                    {t(locale, 'profileChairperson')}
                  </dt>
                  <dd className="text-sm text-tinta sm:col-span-8">{profil.ketua}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="border border-garis border-t-2 border-t-ungu bg-kertas p-6 lg:col-span-5">
              <p className="text-sm font-semibold text-ungu">{t(locale, 'profileVision')}</p>
              <p className="mt-3 font-serif text-xl font-semibold text-tinta">{profil.visi}</p>
            </div>

            <div className="border border-garis border-t-2 border-t-merah bg-kertas p-6 lg:col-span-7">
              <p className="text-sm font-semibold text-merah">{t(locale, 'profileMission')}</p>
              <ol className="mt-4 divide-y divide-garis">
                {profil.misi.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-4 py-3.5">
                    <span className="font-serif text-lg font-semibold tabular-nums text-hijau">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm text-tinta">{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-garis pt-8">
            <Link
              href="/program"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-6 py-2.5 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
            >
              {t(locale, 'profileViewPrograms')}
            </Link>
            <Link
              href="/daftar"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-ungu px-6 py-2.5 text-sm font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas"
            >
              {t(locale, 'navFillForm')}
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
