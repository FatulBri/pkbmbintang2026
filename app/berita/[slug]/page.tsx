import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { PhotoPlaceholder } from '@/components/PhotoPlaceholder';
import { getPublishedNewsBySlug } from '@/lib/data/public-queries';
import { getUserPreferences } from '@/lib/i18n-server';
import { formatDateForLocale, t } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [item, { locale }] = await Promise.all([
    getPublishedNewsBySlug(slug),
    getUserPreferences(),
  ]);
  if (!item) {
    return { title: 'Berita Tidak Ditemukan' };
  }
  return {
    title: item.judul,
    description: item.ringkasan || item.judul,
  };
}

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [item, { locale }] = await Promise.all([
    getPublishedNewsBySlug(slug),
    getUserPreferences(),
  ]);

  if (!item) {
    notFound();
  }

  const paragraphs = item.isi.split('\n\n').filter((p) => p.trim().length > 0);

  return (
    <PublicShell>
      <article className="bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <Link
            href="/berita"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-ungu hover:text-hijau"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t(locale, 'newsBack')}</span>
          </Link>

          <header className="mt-6 border-b border-garis pb-6">
            <p className="text-xs font-medium text-tinta-redup">
              {formatDateForLocale(item.tanggal_terbit ?? '', locale)} · {item.penulis_nama}
            </p>
            <h1 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">{item.judul}</h1>
          </header>

          <div className="mt-8">
            <PhotoPlaceholder
              src={item.gambar}
              alt={item.judul}
              caption={item.gambar_keterangan}
              aspectRatio="16/9"
            />
          </div>

          <div className="mt-8 max-w-[68ch] space-y-5 text-tinta">
            {paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>
      </article>
    </PublicShell>
  );
}
