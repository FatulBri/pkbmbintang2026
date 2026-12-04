import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicShell } from '@/components/layout/PublicShell';
import { getInfoPendaftaranContent, getPrograms } from '@/lib/data/public-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Informasi Pendaftaran',
  description:
    'Syarat pendaftaran, alur pra-pendaftaran satu pintu, dan jadwal pendaftaran peserta didik baru PKBM Bintang Tigaraksa.',
};

export default async function InformasiPendaftaranPage() {
  const [info, programs] = await Promise.all([getInfoPendaftaranContent(), getPrograms()]);
  const stepBgClasses = ['bg-hijau', 'bg-ungu', 'bg-merah'];

  return (
    <PublicShell>
      <section className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-ungu">Penerimaan Warga Belajar</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Informasi Pendaftaran PKBM Bintang
          </h1>
          <p className="mt-4 max-w-[68ch] text-tinta">{info.ringkasan}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/daftar"
              data-testid="info-cta-daftar"
              className="inline-flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-[4px] bg-hijau px-6 py-3 text-base font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
            >
              Isi Formulir Pra-Pendaftaran
            </Link>
            <Link
              href="/daftar/cek-status"
              data-testid="info-cta-cek-status"
              className="inline-flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-[4px] border border-ungu px-5 py-3 text-sm font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas"
            >
              Cek Status Pendaftaran
            </Link>
            <Link
              href="/kontak"
              className="inline-flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-[4px] border border-garis px-5 py-3 text-sm font-semibold text-tinta transition-colors duration-150 hover:border-tinta"
            >
              Hubungi Pengurus
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-garis bg-kertas-gelap py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Syarat & Jadwal */}
            <div className="space-y-6 lg:col-span-5">
              <div className="border border-garis border-t-2 border-t-ungu bg-kertas p-6">
                <h2 className="font-serif text-xl font-semibold text-tinta">Syarat Pendaftaran</h2>
                <ol className="mt-4 divide-y divide-garis">
                  {info.syarat.map((syarat, idx) => (
                    <li key={idx} className="flex items-start gap-3 py-3 text-sm text-tinta">
                      <span className="font-serif font-semibold tabular-nums text-hijau">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{syarat}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="border border-garis border-t-2 border-t-merah bg-kertas p-6">
                <h2 className="font-serif text-xl font-semibold text-tinta">Jadwal Pendaftaran</h2>
                <p className="mt-3 text-sm text-tinta">{info.jadwal_pendaftaran}</p>
                <p className="mt-3 text-xs text-tinta-redup">
                  Program tersedia: {programs.map((p) => p.nama).join(', ')}.
                </p>
              </div>
            </div>

            {/* Alur 1-2-3 */}
            <div className="border border-garis border-t-2 border-t-hijau bg-kertas p-6 sm:p-8 lg:col-span-7">
              <h2 className="font-serif text-2xl font-semibold text-tinta">
                Alur Pra-Pendaftaran Satu Pintu
              </h2>
              <ol className="mt-6 divide-y divide-garis">
                {info.alur.map((step, index) => (
                  <li key={step.langkah} className="flex items-start gap-4 py-5">
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] font-serif text-lg font-semibold tabular-nums text-kertas ${
                        stepBgClasses[index % stepBgClasses.length]
                      }`}
                    >
                      {step.langkah}
                    </span>
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-tinta">{step.judul}</h3>
                      <p className="mt-1 text-sm text-tinta">{step.deskripsi}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-6 border-t border-garis pt-6">
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] bg-hijau px-6 py-3 text-base font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                >
                  Lanjut ke Formulir Pra-Pendaftaran
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
