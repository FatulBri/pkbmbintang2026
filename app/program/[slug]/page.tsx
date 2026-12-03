import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { PhotoPlaceholder } from '@/components/PhotoPlaceholder';
import { getInfoPendaftaranContent, getProgramBySlug } from '@/lib/data/public-queries';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program) {
    return { title: 'Program Tidak Ditemukan' };
  }
  return {
    title: `${program.nama} (${program.jenjang})`,
    description: program.deskripsi,
  };
}

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [program, infoPendaftaran] = await Promise.all([
    getProgramBySlug(slug),
    getInfoPendaftaranContent(),
  ]);

  if (!program) {
    notFound();
  }

  return (
    <PublicShell>
      <section className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Link
            href="/program"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-ungu hover:text-hijau"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke daftar program</span>
          </Link>

          <div className="mt-6 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-ungu">
                {program.jenjang} · Akreditasi {program.akreditasi}
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
                Program {program.nama}
              </h1>
              <p className="mt-4 max-w-[68ch] text-tinta">{program.deskripsi}</p>

              <dl className="mt-8 grid grid-cols-1 border-y border-garis py-5 sm:grid-cols-2 sm:gap-6">
                <div>
                  <dt className="text-xs font-medium text-tinta-redup">Kurikulum</dt>
                  <dd className="mt-1 text-base font-semibold text-tinta">{program.kurikulum}</dd>
                </div>
                <div className="mt-4 sm:mt-0">
                  <dt className="text-xs font-medium text-tinta-redup">Jadwal Belajar</dt>
                  <dd className="mt-1 text-sm text-tinta">{infoPendaftaran.jadwal_pendaftaran}</dd>
                </div>
              </dl>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href={`/daftar?program=${encodeURIComponent(program.nama)}`}
                  data-testid="program-detail-cta-daftar"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] bg-hijau px-6 py-3 text-base font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                >
                  Daftar Program {program.nama}
                </Link>
                <Link
                  href="/pendaftaran/informasi"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] border border-ungu px-5 py-3 text-sm font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas"
                >
                  Baca syarat pendaftaran
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <PhotoPlaceholder
                alt={`kegiatan belajar ${program.nama}`}
                caption={`Foto: kegiatan belajar ${program.nama} PKBM Bintang`}
                aspectRatio="4/3"
              />
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
