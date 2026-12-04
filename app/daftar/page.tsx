import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicShell } from '@/components/layout/PublicShell';
import { RegistrationForm } from '@/components/registration/RegistrationForm';
import { getPrograms } from '@/lib/data/public-queries';
import { getUserPreferences } from '@/lib/i18n-server';
import { t } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Formulir Pra-Pendaftaran',
  description:
    'Isi formulir pra-pendaftaran satu pintu PKBM Bintang Kabupaten Tangerang untuk program Paket A, Paket B, atau Paket C IPS.',
};

export default async function DaftarPage({
  searchParams,
}: {
  searchParams: Promise<{ program?: string }>;
}) {
  const [sp, programs, { locale }] = await Promise.all([
    searchParams,
    getPrograms(),
    getUserPreferences(),
  ]);
  const programNames = programs.map((p) => p.nama);
  const candidate = sp.program;
  const initialProgram =
    candidate && programNames.includes(candidate) ? candidate : undefined;

  return (
    <PublicShell>
      <section className="border-b border-garis bg-kertas py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-ungu">{t(locale, 'formLabel')}</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Formulir Pra-Pendaftaran Peserta Didik Baru
          </h1>
          <p className="mt-3 max-w-[68ch] text-tinta-redup">
            {t(locale, 'formIntro')}
          </p>
          <p className="mt-2 text-sm">
            {t(locale, 'formNotReadRequirements')}{' '}
            <Link
              href="/pendaftaran/informasi"
              className="font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
            >
              {t(locale, 'formReadInfo')}
            </Link>
            {' · '}
            {t(locale, 'formAlreadyRegistered')}{' '}
            <Link
              href="/daftar/cek-status"
              data-testid="daftar-link-cek-status"
              className="font-semibold text-ungu underline underline-offset-4 hover:text-hijau"
            >
              {t(locale, 'formCheckStatus')}
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="bg-kertas-gelap py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <RegistrationForm
            programOptions={programNames}
            initialProgram={initialProgram}
            locale={locale}
          />
        </div>
      </section>
    </PublicShell>
  );
}
