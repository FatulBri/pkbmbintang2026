import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicShell } from '@/components/layout/PublicShell';
import { PhotoPlaceholder } from '@/components/PhotoPlaceholder';
import { getPublishedNews } from '@/lib/data/public-queries';
import { getUserPreferences } from '@/lib/i18n-server';
import { formatDateForLocale, t } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Berita',
  description:
    'Pengumuman dan berita resmi terbaru dari PKBM Bintang Kecamatan Tigaraksa, Kabupaten Tangerang.',
};

export default async function BeritaListPage({
  searchParams,
}: {
  searchParams: Promise<{ halaman?: string }>;
}) {
  const sp = await searchParams;
  const pageNum = Number(sp.halaman || '1');
  const currentPage = Number.isFinite(pageNum) && pageNum >= 1 ? Math.floor(pageNum) : 1;

  const [{ items, total, page, totalPages }, { locale }] = await Promise.all([
    getPublishedNews(currentPage, 5),
    getUserPreferences(),
  ]);

  return (
    <PublicShell>
      <section className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-ungu">{t(locale, 'newsLabel')}</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Berita &amp; Pengumuman PKBM Bintang
          </h1>
          <p className="mt-4 max-w-[68ch] text-tinta-redup">
            {t(locale, 'newsIntro')}
          </p>
        </div>
      </section>

      <section className="bg-kertas-gelap py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {items.length === 0 ? (
            <div className="border border-garis bg-kertas p-8 text-center">
              <p className="text-tinta-redup">{t(locale, 'newsEmpty')}</p>
            </div>
          ) : (
            <div className="divide-y divide-garis border border-garis border-t-2 border-t-ungu bg-kertas px-5 sm:px-8">
              {items.map((item) => (
                <article
                  key={item.id}
                  data-testid={`news-item-${item.slug}`}
                  className="grid grid-cols-1 items-start gap-6 py-7 lg:grid-cols-12"
                >
                  <div className="lg:col-span-4">
                    <PhotoPlaceholder
                      src={item.gambar}
                      alt={item.judul}
                      caption={item.gambar_keterangan}
                      aspectRatio="4/3"
                    />
                  </div>
                  <div className="lg:col-span-8">
                    <p className="text-xs font-medium text-tinta-redup">
                      {formatDateForLocale(item.tanggal_terbit ?? '', locale)} · {item.penulis_nama}
                    </p>
                    <h2 className="mt-2 font-serif text-2xl font-semibold text-tinta">
                      <Link
                        href={`/berita/${item.slug}`}
                        data-testid={`news-link-${item.slug}`}
                        className="hover:text-hijau hover:underline"
                      >
                        {item.judul}
                      </Link>
                    </h2>
                    <p className="mt-3 max-w-[68ch] text-tinta">{item.ringkasan}</p>
                    <div className="mt-4">
                      <Link
                        href={`/berita/${item.slug}`}
                        className="inline-flex min-h-[44px] items-center text-sm font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
                      >
                        {t(locale, 'newsReadMore')}
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Paginasi */}
          <nav
            aria-label={t(locale, 'newsPagination')}
            data-testid="news-pagination"
            className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-garis pt-6"
          >
            <p className="text-sm text-tinta-redup">
              {t(locale, 'newsPages')} <span className="font-semibold tabular-nums text-tinta">{page}</span> {locale === 'en' ? 'of' : 'dari'}{' '}
              <span className="font-semibold tabular-nums text-tinta">{totalPages}</span> ({total}{' '}
              {t(locale, 'newsPublished')})
            </p>
            <div className="flex items-center gap-3">
              {page > 1 ? (
                <Link
                  href={`/berita?halaman=${page - 1}`}
                  data-testid="news-pagination-prev"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-tinta bg-kertas px-4 py-2 text-sm font-semibold text-tinta hover:bg-kertas-gelap"
                >
                  {t(locale, 'previous')}
                </Link>
              ) : (
                <span
                  data-testid="news-pagination-prev"
                  aria-disabled="true"
                  className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center rounded-[4px] border border-garis bg-kertas px-4 py-2 text-sm font-medium text-tinta-redup"
                >
                  {t(locale, 'previous')}
                </span>
              )}

              {page < totalPages ? (
                <Link
                  href={`/berita?halaman=${page + 1}`}
                  data-testid="news-pagination-next"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-tinta bg-kertas px-4 py-2 text-sm font-semibold text-tinta hover:bg-kertas-gelap"
                >
                  {t(locale, 'next')}
                </Link>
              ) : (
                <span
                  data-testid="news-pagination-next"
                  aria-disabled="true"
                  className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center rounded-[4px] border border-garis bg-kertas px-4 py-2 text-sm font-medium text-tinta-redup"
                >
                  {t(locale, 'next')}
                </span>
              )}
            </div>
          </nav>
        </div>
      </section>
    </PublicShell>
  );
}
