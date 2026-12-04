import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import {
  buildEmailUrl,
  buildWhatsAppUrl,
  getKontakContent,
} from '@/lib/data/public-queries';
import { getUserPreferences } from '@/lib/i18n-server';
import { t } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Konfirmasi Pra-Pendaftaran',
  description: 'Bukti penerimaan pra-pendaftaran dan nomor referensi unik PKBM Bintang.',
};

export default async function KonfirmasiPendaftaranPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; program?: string }>;
}) {
  const sp = await searchParams;
  const refNumber = (sp.ref || '').trim();
  const program = (sp.program || '').trim();
  const [kontak, { locale }] = await Promise.all([
    getKontakContent(),
    getUserPreferences(),
  ]);

  const waHref = buildWhatsAppUrl(
    kontak.whatsapp_tautan,
    refNumber
      ? `Halo pengurus PKBM Bintang, saya sudah mengisi pra-pendaftaran dengan nomor referensi ${refNumber}.`
      : 'Halo pengurus PKBM Bintang, saya ingin menanyakan status pendaftaran.'
  );
  const emailHref = buildEmailUrl(
    kontak.email,
    'Informasi pra-pendaftaran PKBM Bintang',
    refNumber ? `Nomor referensi pendaftaran: ${refNumber}` : undefined
  );
  const contactHref = waHref ?? emailHref;

  return (
    <PublicShell>
      <section className="bg-kertas-gelap py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          {refNumber ? (
            <div className="border border-garis border-t-2 border-t-hijau bg-kertas p-6 sm:p-10">
              <div className="flex items-start gap-3 text-hijau">
                <CheckCircle2 className="mt-1 h-6 w-6 shrink-0" strokeWidth={2} />
                <div>
                  <p className="text-sm font-semibold text-hijau">{t(locale, 'confirmationReceived')}</p>
                  <h1 className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">
                    {t(locale, 'confirmationSaved')}
                  </h1>
                </div>
              </div>

              <div className="mt-6 border border-garis bg-kertas-gelap p-5">
                <p className="text-xs font-semibold text-tinta-redup">{t(locale, 'confirmationReference')}</p>
                <p
                  data-testid="reg-confirm-ref"
                  className="mt-1 font-mono text-2xl font-semibold tabular-nums text-tinta sm:text-3xl"
                >
                  {refNumber}
                </p>
                {program && (
                  <p className="mt-2 text-sm text-tinta">
                    {t(locale, 'confirmationSelectedProgram')} <span className="font-semibold text-ungu">{program}</span> ·
                    {t(locale, 'confirmationInitialStatus')} <span className="font-semibold text-hijau">{locale === 'en' ? 'New' : 'Baru'}</span>
                  </p>
                )}
              </div>

              <div className="mt-6 space-y-3 text-sm text-tinta">
                <p className="font-semibold text-tinta">{t(locale, 'confirmationNextSteps')}</p>
                <ol className="list-decimal space-y-2 pl-5">
                  <li>{t(locale, 'confirmationStepOne')}</li>
                  <li>
                    {t(locale, 'confirmationStepTwo')}
                  </li>
                  <li>
                    {t(locale, 'confirmationStepThree')}
                  </li>
                </ol>
              </div>

              <div className="mt-8 flex flex-wrap gap-4 border-t border-garis pt-6">
                <Link
                  href={`/daftar/cek-status?ref=${encodeURIComponent(refNumber)}`}
                  data-testid="konfirmasi-cek-status"
                  className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-[4px] bg-hijau px-5 py-2.5 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                >
                  {t(locale, 'confirmationCheckStatus')}
                </Link>
                {contactHref && (
                  <a
                    href={contactHref}
                    target={waHref ? '_blank' : undefined}
                    rel={waHref ? 'noopener noreferrer' : undefined}
                    className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-[4px] border border-ungu px-5 py-2.5 text-sm font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas"
                  >
                    {waHref
                      ? t(locale, 'confirmationWhatsapp')
                      : t(locale, 'confirmationEmail')}
                  </a>
                )}
                <Link
                  href="/"
                  className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-[4px] border border-garis px-5 py-2.5 text-sm font-semibold text-tinta transition-colors duration-150 hover:border-tinta"
                >
                  {t(locale, 'confirmationHome')}
                </Link>
              </div>
            </div>
          ) : (
            <div className="border border-garis bg-kertas p-6 sm:p-10">
              <h1 className="font-serif text-2xl font-semibold">
                {t(locale, 'confirmationMissing')}
              </h1>
              <p className="mt-3 text-sm text-tinta-redup">
                {t(locale, 'confirmationMissingHelp')}
              </p>
              <div className="mt-6">
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-5 py-2.5 text-sm font-semibold text-kertas"
                >
                  {t(locale, 'confirmationOpenForm')}
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
