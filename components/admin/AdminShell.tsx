'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpen,
  CalendarDays,
  FileEdit,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Newspaper,
  Users,
  UserCog,
  X,
  ExternalLink,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandMark';
import { BINTANG_FULL_NAME } from '@/lib/brand';
import type { StaffProfile } from '@/lib/types';

interface AdminNavItem {
  href: string;
  label: string;
  testId: string;
  adminOnly?: boolean;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { href: '/admin', label: 'Dasbor', testId: 'admin-nav-dasbor', icon: LayoutDashboard },
  { href: '/admin/berita', label: 'Berita', testId: 'admin-nav-berita', icon: Newspaper },
  { href: '/admin/kegiatan', label: 'Kegiatan', testId: 'admin-nav-kegiatan', icon: CalendarDays },
  {
    href: '/admin/pendaftar',
    label: 'Pendaftar',
    testId: 'admin-nav-pendaftar',
    adminOnly: true,
    icon: Users,
  },
  {
    href: '/admin/konten',
    label: 'Konten & Program',
    testId: 'admin-nav-konten',
    adminOnly: true,
    icon: FileEdit,
  },
  {
    href: '/admin/akun',
    label: 'Akun Tutor',
    testId: 'admin-nav-akun',
    adminOnly: true,
    icon: UserCog,
  },
  {
    href: '/admin/basis-pengetahuan',
    label: 'Basis Pengetahuan',
    testId: 'admin-nav-basis-pengetahuan',
    adminOnly: true,
    icon: BookOpen,
  },
  {
    href: '/admin/log-chatbot',
    label: 'Log Chatbot',
    testId: 'admin-nav-log-chatbot',
    adminOnly: true,
    icon: MessageSquareText,
  },
];

export function AdminShell({
  staff,
  children,
}: {
  staff: StaffProfile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const visibleNav = ADMIN_NAV_ITEMS.filter(
    (item) => !item.adminOnly || staff.peran === 'admin'
  );

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  function isActive(href: string): boolean {
    if (href === '/admin') return pathname === '/admin';
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
    }
  }

  const roleLabel = staff.peran === 'admin' ? 'Admin' : 'Tutor';
  const currentPageLabel =
    visibleNav.find((item) => isActive(item.href))?.label ?? 'Panel Pengelola';

  return (
    <div data-admin-shell className="min-h-screen bg-[#f3f6f4] text-tinta">
      <div className="h-1 w-full bg-gradient-to-r from-hijau via-emas to-ungu" />

      <div className="mx-auto flex min-h-[calc(100vh-4px)] max-w-[1600px]">
        {/* Sidebar Desktop */}
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col justify-between border-r border-garis/80 bg-white shadow-sm lg:flex">
          <div>
            <div className="border-b border-garis/80 px-5 py-6">
              <Link href="/admin" className="flex items-center gap-2.5">
                <BrandLogo size="sm" />
                <div className="min-w-0">
                  <span className="block font-sans text-sm font-extrabold uppercase tracking-[0.06em] text-hijau">
                    PKBM BINTANG
                  </span>
                  <span className="mt-1 block text-[9px] font-medium leading-4 text-tinta-redup">
                    {BINTANG_FULL_NAME}
                  </span>
                </div>
              </Link>
            </div>

            <nav aria-label="Menu panel admin" className="space-y-1.5 p-3">
              {visibleNav.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-testid={item.testId}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-150 ${
                      active
                        ? 'bg-hijau/10 font-semibold text-hijau shadow-sm ring-1 ring-hijau/10'
                        : 'font-medium text-tinta-redup hover:bg-kertas-gelap hover:text-tinta'
                    }`}
                  >
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-hijau' : 'text-tinta-redup'}`}
                      strokeWidth={1.75}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-garis/80 p-4">
            <div className="flex items-center gap-3 rounded-2xl bg-kertas-gelap p-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-hijau text-sm font-bold text-white">
                {staff.nama.trim().charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-tinta">{staff.nama}</p>
                <p className="mt-0.5 text-[11px] text-ungu" data-testid="admin-current-role">
                  Peran: {roleLabel}
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-hijau transition-colors hover:bg-hijau/10 hover:text-ungu"
            >
              <span>Lihat Situs Publik</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 border-b border-garis/80 bg-white/95 shadow-sm backdrop-blur-xl">
            <div className="flex min-h-[76px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <button
                  type="button"
                  data-testid="admin-btn-hamburger"
                  aria-label={mobileMenuOpen ? 'Tutup menu admin' : 'Buka menu admin'}
                  aria-expanded={mobileMenuOpen}
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-garis bg-kertas text-tinta transition-colors hover:border-hijau hover:text-hijau lg:hidden"
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10px] font-bold uppercase tracking-[0.16em] text-hijau">
                    Area Pengelola
                  </p>
                  <p className="truncate font-sans text-base font-bold text-tinta sm:text-lg">
                    {currentPageLabel}
                  </p>
                  <p className="truncate text-[11px] text-tinta-redup">
                    {staff.nama} · Peran {roleLabel}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <Link
                  href="/"
                  className="hidden min-h-[40px] items-center gap-1.5 rounded-xl border border-garis px-3 py-1.5 text-xs font-semibold text-tinta transition-colors hover:border-hijau hover:bg-hijau/5 hover:text-hijau sm:inline-flex"
                >
                  <span>Halaman Publik</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  data-testid="admin-logout"
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-merah/30 bg-merah/5 px-3.5 py-2 text-sm font-semibold text-merah transition-colors duration-150 hover:bg-merah hover:text-kertas disabled:opacity-60"
                >
                  <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>{loggingOut ? 'Keluar...' : 'Keluar'}</span>
                </button>
              </div>
            </div>

            {/* Mobile Drawer */}
            {mobileMenuOpen && (
              <nav
                data-testid="admin-mobile-drawer"
                aria-label="Navigasi panel admin ponsel"
                className="border-t border-garis/80 bg-kertas px-4 py-3 shadow-lg lg:hidden"
              >
                <div className="space-y-1">
                  {visibleNav.map((item) => {
                    const active = isActive(item.href);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        data-testid={`mobile-${item.testId}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium ${
                          active
                            ? 'bg-hijau/10 font-semibold text-hijau'
                            : 'text-tinta-redup hover:bg-kertas-gelap hover:text-tinta'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-semibold text-hijau hover:bg-hijau/10"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" />
                    <span>Lihat Halaman Publik</span>
                  </Link>
                </div>
              </nav>
            )}
          </header>

          <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
