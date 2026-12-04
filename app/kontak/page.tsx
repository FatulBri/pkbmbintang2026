import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import {
  buildEmailUrl,
  buildWhatsAppUrl,
  getKontakContent,
  getProfilContent,
} from '@/lib/data/public-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kontak',
  description:
    'Alamat sekretariat, email, akun Instagram, dan lokasi PKBM Bintang di Kecamatan Tigaraksa, Kabupaten Tangerang.',
};

export default async function KontakPage() {
  const [kontak, profil] = await Promise.all([getKontakContent(), getProfilContent()]);
  const waHref = buildWhatsAppUrl(
    kontak.whatsapp_tautan,
    'Halo pengurus PKBM Bintang, saya ingin menanyakan informasi lembaga dan pendaftaran.'
  );
  const emailHref = buildEmailUrl(kontak.email, 'Informasi PKBM Bintang');

  const safeInstagramUrl =
    kontak.instagram_url && /^https?:\/\//i.test(kontak.instagram_url)
      ? kontak.instagram_url
      : null;
  const safeTiktokUrl =
    kontak.tiktok_url && /^https?:\/\//i.test(kontak.tiktok_url) ? kontak.tiktok_url : null;

  const safeMapUrl =
    kontak.peta_url && /^https?:\/\//i.test(kontak.peta_url) ? kontak.peta_url : null;

  return (
    <PublicShell>
      <section className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-ungu">Sekretariat &amp; Layanan Informasi</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Kontak &amp; Lokasi {profil.nama_lembaga}
          </h1>
          <p className="mt-4 max-w-[68ch] text-tinta-redup">
            Hubungi pengurus untuk pertanyaan seputar berkas fisik, rincian biaya, jadwal tatap
            muka, atau kunjungan ke sekretariat di Kecamatan Tigaraksa.
          </p>
        </div>
      </section>

      <section className="bg-kertas-gelap py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="border border-garis border-t-2 border-t-hijau bg-kertas p-6 sm:p-8 lg:col-span-7">
              <h2 className="font-serif text-2xl font-semibold text-tinta">Informasi Kontak Resmi</h2>

              <dl className="mt-6 divide-y divide-garis">
                <div className="py-4">
                  <dt className="text-xs font-semibold text-tinta-redup">Alamat Sekretariat</dt>
                  <dd className="mt-1.5 flex items-start gap-2.5 text-base text-tinta">
                    <MapPin className="mt-1 h-5 w-5 shrink-0 text-merah" />
                    <span>{kontak.alamat}</span>
                  </dd>
                </div>

                {waHref && (
                  <div className="py-4">
                    <dt className="text-xs font-semibold text-tinta-redup">WhatsApp Pengurus</dt>
                    <dd className="mt-1.5 space-y-3">
                      <p className="flex items-center gap-2.5 text-base font-medium text-tinta">
                        <Phone className="h-4 w-4 shrink-0 text-hijau" />
                        <span>{kontak.nomor_whatsapp}</span>
                      </p>
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="contact-whatsapp-link"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-5 py-2.5 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                      >
                        Buka Percakapan WhatsApp Pengurus
                      </a>
                    </dd>
                  </div>
                )}

                <div className="py-4">
                  <dt className="text-xs font-semibold text-tinta-redup">Email Pengurus</dt>
                  <dd className="mt-1.5 flex flex-wrap items-center gap-3 text-base text-tinta">
                    <span className="flex items-center gap-2.5">
                      <Mail className="h-4 w-4 shrink-0 text-hijau" />
                      {kontak.email}
                    </span>
                    {emailHref && (
                      <a
                        href={emailHref}
                        className="font-medium text-ungu underline underline-offset-4 hover:text-hijau"
                      >
                        Kirim email
                      </a>
                    )}
                  </dd>
                </div>

                <div className="py-4">
                  <dt className="text-xs font-semibold text-tinta-redup">Instagram</dt>
                  <dd className="mt-1.5 text-base text-tinta">
                    {safeInstagramUrl ? (
                      <a
                        href={safeInstagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-ungu underline underline-offset-4 hover:text-hijau"
                      >
                        {kontak.instagram}
                      </a>
                    ) : (
                      <span>{kontak.instagram}</span>
                    )}
                  </dd>
                </div>

                <div className="py-4">
                  <dt className="text-xs font-semibold text-tinta-redup">TikTok</dt>
                  <dd className="mt-1.5 text-base text-tinta">
                    {safeTiktokUrl ? (
                      <a
                        href={safeTiktokUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-ungu underline underline-offset-4 hover:text-hijau"
                      >
                        {kontak.tiktok}
                      </a>
                    ) : (
                      kontak.tiktok
                    )}
                  </dd>
                </div>

                <div className="py-4">
                  <dt className="text-xs font-semibold text-tinta-redup">Jam Layanan</dt>
                  <dd className="mt-1.5 text-base text-tinta">{kontak.jam_layanan}</dd>
                </div>
              </dl>
            </div>

            <div className="border border-garis border-t-2 border-t-ungu bg-kertas p-6 sm:p-8 lg:col-span-5">
              <h2 className="font-serif text-2xl font-semibold text-tinta">Peta Lokasi</h2>
              <p className="mt-2 text-sm text-tinta-redup">
                Wilayah layanan: {profil.kecamatan}, {profil.kabupaten}, {profil.provinsi}.
              </p>

              <div className="mt-6 flex aspect-[4/3] w-full flex-col items-center justify-center border border-garis bg-kertas-gelap p-6 text-center">
                <MapPin className="h-7 w-7 text-merah" />
                <p className="mt-3 text-sm font-semibold text-tinta">{kontak.peta_label}</p>
                {safeMapUrl ? (
                  <a
                    href={safeMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="contact-map-link"
                    className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-ungu px-4 py-2 text-sm font-semibold text-ungu hover:bg-ungu hover:text-kertas"
                  >
                    Buka di Google Maps
                  </a>
                ) : (
                  <p className="mt-2 text-xs text-tinta-redup">
                    Tautan peta akan muncul setelah data resmi lokasi dilengkapi oleh pengurus.
                  </p>
                )}
              </div>

              <div className="mt-6 border-t border-garis pt-5">
                <p className="text-sm text-tinta-redup">Ingin langsung mendaftar dari rumah?</p>
                <Link
                  href="/daftar"
                  className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
                >
                  Isi Formulir Pra-Pendaftaran
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
