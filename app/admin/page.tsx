import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowUpRight, CalendarDays, FileText, UserPlus, Users } from 'lucide-react';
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
    <div className="mx-auto max-w-[1500px] space-y-6 sm:space-y-8">
      <header className="relative isolate overflow-hidden rounded-3xl bg-[#102a20] px-5 py-6 text-white shadow-xl shadow-[#102a20]/10 sm:px-8 sm:py-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-hijau/40 blur-3xl" />
          <div className="absolute -bottom-40 left-1/3 h-72 w-72 rounded-full bg-ungu/20 blur-3xl" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emas" />
              Ringkasan Operasional
            </p>
            <h1 className="mt-4 font-sans text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Dasbor Panel Pengelola
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">
              Selamat datang, {staff.nama}. Pantau aktivitas dan kelola layanan PKBM Bintang dari
              satu tempat.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/berita"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emas px-4 py-2.5 text-sm font-bold text-[#102a20] transition-colors hover:bg-amber-300"
          >
            Kelola Berita
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/admin/kegiatan"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            Kelola Kegiatan
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          </div>
        </div>
      </header>

      {/* Ringkasan Angka */}
      <section aria-label="Statistik ringkas">
        <div
          className={`grid grid-cols-1 gap-3 sm:grid-cols-2 xl:gap-4 ${
            isAdmin ? 'xl:grid-cols-4' : 'xl:grid-cols-3'
          }`}
        >
          {isAdmin && (
            <>
              <div className="rounded-2xl border border-garis/80 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-tinta-redup">Pendaftar berstatus Baru</p>
                    <p data-testid="admin-stat-pendaftar-baru" className="mt-3 font-sans text-3xl font-bold tabular-nums text-tinta">
                      {stats.pendaftarBaru}
                    </p>
                  </div>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-merah/10 text-merah">
                    <UserPlus className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </div>
              <div className="rounded-2xl border border-garis/80 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-tinta-redup">Total data pra-pendaftaran</p>
                    <p data-testid="admin-stat-total-pendaftar" className="mt-3 font-sans text-3xl font-bold tabular-nums text-tinta">
                      {stats.totalPendaftar}
                    </p>
                  </div>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-ungu/10 text-ungu">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </>
          )}

          <div className="rounded-2xl border border-garis/80 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-tinta-redup">Berita terbit ({stats.beritaDraf} draf)</p>
                <p data-testid="admin-stat-berita-terbit" className="mt-3 font-sans text-3xl font-bold tabular-nums text-tinta">
                  {stats.beritaTerbit}
                </p>
              </div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-hijau/10 text-hijau">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          </div>

          {!isAdmin && (
            <div className="rounded-2xl border border-garis/80 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-tinta-redup">Berita berstatus draf</p>
                  <p data-testid="admin-stat-berita-draf" className="mt-3 font-sans text-3xl font-bold tabular-nums text-tinta">
                    {stats.beritaDraf}
                  </p>
                </div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emas/15 text-ungu">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-garis/80 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-tinta-redup">Agenda kegiatan tercatat</p>
                <p data-testid="admin-stat-kegiatan" className="mt-3 font-sans text-3xl font-bold tabular-nums text-tinta">
                  {stats.kegiatanAktif}
                </p>
              </div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emas/15 text-ungu">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Daftar Ringkas */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {isAdmin && (
          <section className="rounded-2xl border border-garis/80 bg-white p-5 shadow-sm sm:p-6 xl:col-span-6">
            <div className="flex items-center justify-between gap-2 border-b border-garis/80 pb-4">
              <h2 className="font-sans text-base font-bold text-tinta">
                Pendaftar Terbaru
              </h2>
              <Link
                href="/admin/pendaftar"
                className="inline-flex items-center gap-1 text-xs font-semibold text-hijau hover:text-ungu"
              >
                Lihat Semua
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            {recentRegistrations.length === 0 ? (
              <p className="py-6 text-sm text-tinta-redup">Belum ada data pra-pendaftaran masuk.</p>
            ) : (
              <ul className="divide-y divide-garis">
                {recentRegistrations.slice(0, 4).map((reg) => (
                  <li key={reg.id} className="flex items-center justify-between gap-3 py-3.5 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-tinta">{reg.nama_calon}</p>
                      <p className="text-xs text-tinta-redup">
                        <span className="font-mono">{reg.nomor_referensi}</span> · {reg.program}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-kertas-gelap px-2.5 py-1 text-[11px] font-semibold text-ungu">
                      {reg.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section
          className={`rounded-2xl border border-garis/80 bg-white p-5 shadow-sm sm:p-6 ${
            isAdmin ? 'xl:col-span-6' : 'xl:col-span-12'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-garis/80 pb-4">
            <h2 className="font-sans text-base font-bold text-tinta">
              Berita &amp; Kegiatan Terkini
            </h2>
            <Link
              href="/admin/berita"
              className="inline-flex items-center gap-1 text-xs font-semibold text-hijau hover:text-ungu"
            >
              Kelola Publikasi
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="divide-y divide-garis">
            {allNews.slice(0, 3).map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3.5 text-sm">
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
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    item.status === 'terbit'
                      ? 'bg-hijau/10 text-hijau'
                      : 'bg-ungu/10 text-ungu'
                  }`}
                >
                  {item.status === 'terbit' ? 'Terbit' : 'Draf'}
                </span>
              </li>
            ))}
            {allActivities.slice(0, 2).map((act) => (
              <li key={act.id} className="flex items-center justify-between gap-3 py-3.5 text-sm">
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
