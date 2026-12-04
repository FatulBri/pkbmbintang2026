import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicShell } from '@/components/layout/PublicShell';
import { PhotoPlaceholder } from '@/components/PhotoPlaceholder';
import { getActivities } from '@/lib/data/public-queries';
import { getUserPreferences } from '@/lib/i18n-server';
import { formatDateForLocale, t } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kegiatan',
  description:
    'Dokumentasi agenda dan kegiatan pembelajaran warga belajar PKBM Bintang Kecamatan Tigaraksa, Kabupaten Tangerang.',
};

export default async function KegiatanListPage() {
  const [activities, { locale }] = await Promise.all([getActivities(), getUserPreferences()]);

  return (
    <PublicShell>
      <section className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-ungu">{t(locale, 'activityLabel')}</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Kegiatan PKBM Bintang
          </h1>
          <p className="mt-4 max-w-[68ch] text-tinta-redup">
            {t(locale, 'activityIntro')}
          </p>
        </div>
      </section>

      <section className="bg-kertas-gelap py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {activities.length === 0 ? (
            <div className="border border-garis bg-kertas p-8 text-center">
              <p className="text-tinta-redup">{t(locale, 'activityEmpty')}</p>
            </div>
          ) : (
            <div className="divide-y divide-garis border-t-2 border-merah bg-kertas px-5 sm:px-8">
              {activities.map((item) => (
                <article
                  key={item.id}
                  data-testid={`activity-item-${item.slug}`}
                  className="grid grid-cols-1 items-start gap-6 py-7 lg:grid-cols-12"
                >
                  <div className="lg:col-span-4">
                    <PhotoPlaceholder
                      src={item.foto}
                      alt={item.judul}
                      caption={item.foto_keterangan}
                      aspectRatio="4/3"
                    />
                  </div>
                  <div className="lg:col-span-8">
                    <p className="text-xs font-medium text-tinta-redup">
                      {formatDateForLocale(item.tanggal, locale)} · {item.lokasi}
                    </p>
                    <h2 className="mt-2 font-serif text-2xl font-semibold text-tinta">
                      <Link
                        href={`/kegiatan/${item.slug}`}
                        data-testid={`activity-link-${item.slug}`}
                        className="hover:text-hijau hover:underline"
                      >
                        {item.judul}
                      </Link>
                    </h2>
                    <p className="mt-3 max-w-[68ch] text-tinta">{item.deskripsi}</p>
                    <div className="mt-4">
                      <Link
                        href={`/kegiatan/${item.slug}`}
                        className="inline-flex min-h-[44px] items-center text-sm font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
                      >
                        {t(locale, 'activityDetails')}
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
