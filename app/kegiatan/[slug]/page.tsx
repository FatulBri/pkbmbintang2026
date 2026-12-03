import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, MapPin } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { PhotoPlaceholder } from '@/components/PhotoPlaceholder';
import { formatTanggalIndonesia, getActivityBySlug } from '@/lib/data/public-queries';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getActivityBySlug(slug);
  if (!item) {
    return { title: 'Kegiatan Tidak Ditemukan' };
  }
  return {
    title: item.judul,
    description: item.deskripsi,
  };
}

export default async function KegiatanDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getActivityBySlug(slug);

  if (!item) {
    notFound();
  }

  return (
    <PublicShell>
      <article className="bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <Link
            href="/kegiatan"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-ungu hover:text-hijau"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke daftar kegiatan</span>
          </Link>

          <header className="mt-6 border-b border-garis pb-6">
            <p className="text-xs font-medium text-tinta-redup">
              {formatTanggalIndonesia(item.tanggal)}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">{item.judul}</h1>
            <p className="mt-3 flex items-start gap-2 text-sm text-tinta-redup">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-merah" />
              <span>{item.lokasi}</span>
            </p>
          </header>

          <div className="mt-8">
            <PhotoPlaceholder
              src={item.foto}
              alt={item.judul}
              caption={item.foto_keterangan}
              aspectRatio="16/9"
            />
          </div>

          <div className="mt-8 max-w-[68ch] text-tinta">
            <p>{item.deskripsi}</p>
          </div>
        </div>
      </article>
    </PublicShell>
  );
}
