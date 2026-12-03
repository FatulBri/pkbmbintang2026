import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentStaffSession } from '@/lib/auth/session';
import {
  getAdminDashboardStats,
  getAdminRegistrations,
  getAllAdminActivities,
  getAllAdminNews,
} from '@/lib/data/admin-queries';
import { formatTanggalIndonesia } from '@/lib/data/public-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Dasbor Panel Admin',
};

export default async function AdminDashboardPage() {
  const staff = await getCurrentStaffSession();
  if (!staff) redirect('/login');

  const isAdmin = staff.peran === 'admin';
  const [stats, allNews, allActivities, recentRegistrations] = await Promise.all([
    getAdminDashboardStats(staff.peran),
    getAllAdminNews(),
    getAllAdminActivities(),
    isAdmin ? getAdminRegistrations() : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-garis pb-5">
        <div>
          <p className="text-xs font-semibold text-ungu">Ringkasan Operasional</p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-tinta sm:text-3xl">
            Dasbor Panel Pengelola
          </h1>
          <p className="mt-1.5 text-sm text-tinta-redup">
            Selamat datang, {staff.nama}. Gunakan menu di sebelah kiri untuk mengelola publikasi
            dan layanan PKBM Bintang.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/berita"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-4 py-2 text-sm font-semibold text-kertas hover:bg-hijau-gelap"
          >
            Kelola Berita
          </Link>
          <Link
            href="/admin/kegiatan"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-ungu px-4 py-2 text-sm font-semibold text-ungu hover:bg-ungu hover:text-kertas"
          >
            Kelola Kegiatan
          </Link>
        </div>
      </div>

      {/* Ringkasan Angka */}
      <section aria-label="Statistik ringkas">
        <div
          className={`grid grid-cols-1 border border-garis bg-white sm:divide-x sm:divide-garis ${
            isAdmin ? 'sm:grid-cols-2 xl:grid-cols-4' : 'sm:grid-cols-3'
          }`}
        >
          {isAdmin && (
            <>
              <div className="border-t-2 border-t-merah p-5">
                <p
                  data-testid="admin-stat-pendaftar-baru"
                  className="font-serif text-4xl font-semibold tabular-nums text-tinta"
                >
                  {stats.pendaftarBaru}
                </p>
                <p className="mt-1 text-xs font-medium text-tinta-redup">
                  Pendaftar berstatus Baru
                </p>
              </div>
              <div className="border-t-2 border-t-emas p-5">
                <p
                  data-testid="admin-stat-total-pendaftar"
                  className="font-serif text-4xl font-semibold tabular-nums text-tinta"
                >
                  {stats.totalPendaftar}
                </p>
                <p className="mt-1 text-xs font-medium text-tinta-redup">
                  Total data pra-pendaftaran
                </p>
              </div>
            </>
          )}

          <div className="border-t-2 border-t-hijau p-5">
            <p
              data-testid="admin-stat-berita-terbit"
              className="font-serif text-4xl font-semibold tabular-nums text-tinta"
            >
              {stats.beritaTerbit}
            </p>
            <p className="mt-1 text-xs font-medium text-tinta-redup">
              Berita terbit ({stats.beritaDraf} draf)
            </p>
          </div>

          {!isAdmin && (
            <div className="border-t-2 border-t-emas p-5">
              <p
                data-testid="admin-stat-berita-draf"
                className="font-serif text-4xl font-semibold tabular-nums text-tinta"
              >
                {stats.beritaDraf}
              </p>
              <p className="mt-1 text-xs font-medium text-tinta-redup">Berita berstatus draf</p>
            </div>
          )}

          <div className="border-t-2 border-t-ungu p-5">
            <p
              data-testid="admin-stat-kegiatan"
              className="font-serif text-4xl font-semibold tabular-nums text-tinta"
            >
              {stats.kegiatanAktif}
            </p>
            <p className="mt-1 text-xs font-medium text-tinta-redup">Agenda kegiatan tercatat</p>
          </div>
        </div>
      </section>

      {/* Daftar Ringkas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {isAdmin && (
          <section className="border border-garis bg-white p-5 lg:col-span-6">
            <div className="flex items-center justify-between gap-2 border-b border-garis pb-3">
              <h2 className="font-serif text-lg font-semibold text-tinta">
                Pendaftar Terbaru
              </h2>
              <Link
                href="/admin/pendaftar"
                className="text-xs font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
              >
                Lihat Semua
              </Link>
            </div>
            {recentRegistrations.length === 0 ? (
              <p className="py-6 text-sm text-tinta-redup">Belum ada data pra-pendaftaran masuk.</p>
            ) : (
              <ul className="divide-y divide-garis">
                {recentRegistrations.slice(0, 4).map((reg) => (
                  <li key={reg.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-tinta">{reg.nama_calon}</p>
                      <p className="text-xs text-tinta-redup">
                        <span className="font-mono">{reg.nomor_referensi}</span> · {reg.program}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-ungu">{reg.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section
          className={`border border-garis bg-white p-5 ${
            isAdmin ? 'lg:col-span-6' : 'lg:col-span-12'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-garis pb-3">
            <h2 className="font-serif text-lg font-semibold text-tinta">
              Berita &amp; Kegiatan Terkini
            </h2>
            <Link
              href="/admin/berita"
              className="text-xs font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
            >
              Kelola Publikasi
            </Link>
          </div>
          <ul className="divide-y divide-garis">
            {allNews.slice(0, 3).map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-tinta">{item.judul}</p>
                  <p className="text-xs text-tinta-redup">
                    Berita ·{' '}
                    {item.tanggal_terbit
                      ? formatTanggalIndonesia(item.tanggal_terbit)
                      : 'Belum terbit'}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-xs font-semibold ${
                    item.status === 'terbit' ? 'text-hijau' : 'text-ungu'
                  }`}
                >
                  {item.status === 'terbit' ? 'Terbit' : 'Draf'}
                </span>
              </li>
            ))}
            {allActivities.slice(0, 2).map((act) => (
              <li key={act.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-tinta">{act.judul}</p>
                  <p className="text-xs text-tinta-redup">
                    Kegiatan · {formatTanggalIndonesia(act.tanggal)}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold text-tinta-redup">Agenda</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
