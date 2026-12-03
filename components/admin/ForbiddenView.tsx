import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';

export function ForbiddenView() {
  return (
    <div
      data-testid="admin-forbidden"
      className="mx-auto max-w-2xl border border-merah border-t-2 border-t-merah bg-white p-6 sm:p-8"
    >
      <div className="flex items-start gap-4">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] bg-kertas-gelap text-merah">
          <ShieldAlert className="h-6 w-6" strokeWidth={1.75} />
        </span>
        <div>
          <p className="text-xs font-semibold text-merah">HTTP 403 · Akses Terbatas</p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-tinta">
            Menu Ini Khusus Admin Lembaga
          </h1>
          <p className="mt-3 text-sm text-tinta-redup">
            Akun dengan peran <strong>Tutor</strong> hanya dapat mengelola Berita dan Kegiatan.
            Pengelolaan data pendaftar, akun tutor, konten lembaga, serta basis pengetahuan hanya
            diizinkan untuk Admin PKBM Bintang.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-5 py-2.5 text-sm font-semibold text-kertas hover:bg-hijau-gelap"
            >
              Kembali ke Dasbor
            </Link>
            <Link
              href="/admin/berita"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-ungu px-5 py-2.5 text-sm font-semibold text-ungu hover:bg-ungu hover:text-kertas"
            >
              Kelola Berita
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
