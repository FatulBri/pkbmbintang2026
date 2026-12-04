import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicShell } from '@/components/layout/PublicShell';
import { getPrograms } from '@/lib/data/public-queries';
import { getUserPreferences } from '@/lib/i18n-server';
import { t } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Program Kesetaraan',
  description:
    'Program pendidikan kesetaraan PKBM Bintang Kabupaten Tangerang: Paket A, Paket B, dan Paket C IPS berakreditasi B.',
};

export default async function ProgramListPage() {
  const [programs, { locale }] = await Promise.all([getPrograms(), getUserPreferences()]);

  return (
    <PublicShell>
      <section className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-ungu">{t(locale, 'programLabel')}</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Program Kesetaraan PKBM Bintang
          </h1>
          <p className="mt-4 max-w-[68ch] text-tinta-redup">
            {t(locale, 'programIntro')}
          </p>
        </div>
      </section>

      <section className="bg-kertas-gelap py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="border border-garis border-t-2 border-t-hijau bg-kertas px-5 sm:px-8">
            {programs.map((program, idx) => (
              <article
                key={program.id}
                data-testid={`program-item-${program.slug}`}
                className="grid grid-cols-1 items-start gap-4 border-b border-garis py-7 sm:grid-cols-12 sm:gap-6"
              >
                <div className="font-serif text-3xl font-semibold tabular-nums text-hijau sm:col-span-2">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div className="sm:col-span-7">
                  <h2 className="font-serif text-2xl font-semibold text-tinta">{program.nama}</h2>
                  <p className="mt-1 text-xs font-semibold text-ungu">
                    {program.jenjang} · {t(locale, 'profileAccreditation')} {program.akreditasi} · {program.kurikulum}
                  </p>
                  <p className="mt-3 max-w-[68ch] text-tinta">{program.deskripsi}</p>
                </div>
                <div className="flex flex-wrap gap-3 sm:col-span-3 sm:flex-col sm:items-end">
                  <Link
                    href={`/program/${program.slug}`}
                    data-testid={`program-detail-link-${program.slug}`}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-ungu px-4 py-2 text-sm font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas"
                  >
                    {t(locale, 'programDetails')}
                  </Link>
                  <Link
                    href={`/daftar?program=${encodeURIComponent(program.nama)}`}
                    className="inline-flex min-h-[44px] items-center text-sm font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
                  >
                    {t(locale, 'programApply')} {program.nama}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
