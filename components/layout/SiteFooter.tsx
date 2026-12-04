import Link from 'next/link';
import { BrandLogo } from '@/components/BrandMark';
import { buildEmailUrl, buildWhatsAppUrl } from '@/lib/data/public-queries';
import type { Program, SiteContentKontak, SiteContentProfil } from '@/lib/types';

interface SiteFooterProps {
  kontak: SiteContentKontak;
  profil: SiteContentProfil;
  programs: Program[];
}

export function SiteFooter({ kontak, profil, programs }: SiteFooterProps) {
  const waHref = buildWhatsAppUrl(
    kontak.whatsapp_tautan,
    'Halo pengurus PKBM Bintang, saya ingin menanyakan informasi pendaftaran.'
  );
  const emailHref = buildEmailUrl(kontak.email, 'Informasi PKBM Bintang');
  const programNames = programs.map((p) => p.nama).join(', ');

  return (
    <footer className="border-t border-garis bg-kertas-gelap text-tinta">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <BrandLogo size="md" />
              <div>
                <p className="font-serif text-lg font-semibold text-ungu">{profil.nama_lembaga}</p>
                <p className="text-xs font-medium text-tinta-redup">{profil.yayasan}</p>
              </div>
            </div>
            <p className="mt-4 max-w-[52ch] text-sm text-tinta">
              Layanan pendidikan kesetaraan {programNames} berbasis {profil.kurikulum} di{' '}
              {profil.kecamatan}, {profil.kabupaten}.
            </p>
            <p className="mt-3 text-xs font-medium text-tinta-redup">
              NPSN <span className="tabular-nums text-tinta">{profil.npsn}</span> · Akreditasi{' '}
              <span className="text-tinta">{profil.akreditasi}</span>
            </p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-serif text-base font-semibold text-tinta">Tautan Informasi</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/profil" className="text-tinta hover:text-hijau hover:underline">
                  Profil Lembaga
                </Link>
              </li>
              <li>
                <Link href="/program" className="text-tinta hover:text-hijau hover:underline">
                  Program Kesetaraan
                </Link>
              </li>
              <li>
                <Link href="/berita" className="text-tinta hover:text-hijau hover:underline">
                  Berita Terbaru
                </Link>
              </li>
              <li>
                <Link href="/kegiatan" className="text-tinta hover:text-hijau hover:underline">
                  Kegiatan
                </Link>
              </li>
              <li>
                <Link
                  href="/pendaftaran/informasi"
                  className="text-tinta hover:text-hijau hover:underline"
                >
                  Informasi Pendaftaran
                </Link>
              </li>
              <li>
                <Link href="/daftar" className="font-semibold text-hijau hover:underline">
                  Formulir Pra-Pendaftaran
                </Link>
              </li>
              <li>
                <Link href="/daftar/cek-status" className="text-tinta hover:text-hijau hover:underline">
                  Cek Status Pendaftaran
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h2 className="font-serif text-base font-semibold text-tinta">Sekretariat &amp; Kontak</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-xs font-medium text-tinta-redup">Alamat</dt>
                <dd className="text-tinta">{kontak.alamat}</dd>
              </div>
              {waHref && (
                <div>
                  <dt className="text-xs font-medium text-tinta-redup">WhatsApp Pengurus</dt>
                  <dd>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-hijau underline underline-offset-4 hover:text-ungu"
                    >
                      {kontak.nomor_whatsapp}
                    </a>
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs font-medium text-tinta-redup">Email Pengurus</dt>
                <dd className="text-tinta">
                  {emailHref ? (
                    <a href={emailHref} className="font-medium underline underline-offset-4">
                      {kontak.email}
                    </a>
                  ) : (
                    kontak.email
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-tinta-redup">Instagram</dt>
                <dd className="text-tinta">
                  {kontak.instagram_url && /^https?:\/\//i.test(kontak.instagram_url) ? (
                    <a
                      href={kontak.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium underline underline-offset-4"
                    >
                      {kontak.instagram}
                    </a>
                  ) : (
                    kontak.instagram
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-tinta-redup">TikTok</dt>
                <dd className="text-tinta">
                  {kontak.tiktok_url && /^https?:\/\//i.test(kontak.tiktok_url) ? (
                    <a
                      href={kontak.tiktok_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium underline underline-offset-4"
                    >
                      {kontak.tiktok}
                    </a>
                  ) : (
                    kontak.tiktok
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-garis pt-6 text-xs text-tinta-redup">
          <p>
            © {new Date().getFullYear()} {profil.nama_lembaga} {profil.kecamatan},{' '}
            {profil.kabupaten}.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/kontak" className="underline underline-offset-4 hover:text-tinta">
              Halaman Kontak &amp; Lokasi
            </Link>
            <Link
              href="/login"
              data-testid="footer-admin-login"
              className="underline underline-offset-4 hover:text-tinta"
            >
              Masuk Pengelola
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
