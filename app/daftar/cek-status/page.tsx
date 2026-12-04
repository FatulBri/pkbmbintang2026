import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicShell } from '@/components/layout/PublicShell';
import { RegistrationStatusLookup } from '@/components/registration/RegistrationStatusLookup';
import {
  buildEmailUrl,
  buildWhatsAppUrl,
  getKontakContent,
} from '@/lib/data/public-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Cek Status Pendaftaran',
  description:
    'Periksa status pengajuan pra-pendaftaran PKBM Bintang Kabupaten Tangerang menggunakan nomor referensi dan tanggal lahir pendaftar.',
};

export default async function CekStatusPendaftaranPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const [sp, kontak] = await Promise.all([searchParams, getKontakContent()]);
  const initialRef = (sp.ref || '').trim();
  const contactUrl =
    buildWhatsAppUrl(kontak.whatsapp_tautan) ??
    buildEmailUrl(kontak.email, 'Bantuan pengecekan status pendaftaran');

  return (
    <PublicShell>
      <section className="border-b border-garis bg-kertas py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-ungu">Pendaftaran Satu Pintu</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Cek Status Pra-Pendaftaran
          </h1>
          <p className="mt-3 max-w-[68ch] text-tinta-redup">
            Pantau perkembangan verifikasi berkas calon peserta didik PKBM Bintang menggunakan nomor
            referensi yang Anda peroleh saat mendaftar.
          </p>
          <p className="mt-2 text-sm">
            Belum pernah mengisi formulir?{' '}
            <Link
              href="/daftar"
              className="font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
            >
              Isi formulir pra-pendaftaran
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="bg-kertas-gelap py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <RegistrationStatusLookup
            initialRef={initialRef}
            contactUrl={contactUrl}
          />
        </div>
      </section>
    </PublicShell>
  );
}
