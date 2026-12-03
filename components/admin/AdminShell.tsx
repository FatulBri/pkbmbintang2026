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

  return (
    <div className="min-h-screen bg-kertas text-tinta">
      <div className="h-1 w-full bg-hijau" />

      <div className="mx-auto flex min-h-[calc(100vh-4px)] max-w-[1440px]">
        {/* Sidebar Desktop */}
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-garis bg-kertas-gelap lg:flex">
          <div>
            <div className="border-b border-garis px-5 py-5">
              <Link href="/admin" className="flex items-center gap-2.5">
                <BrandLogo size="sm" />
                <div>
                  <span className="block font-serif text-base font-semibold text-ungu">
                    PKBM Bintang
                  </span>
                  <span className="block text-xs text-tinta-redup">Panel Pengelola</span>
                </div>
              </Link>
            </div>

            <nav aria-label="Menu panel admin" className="space-y-1 p-3">
              {visibleNav.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-testid={item.testId}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center gap-3 rounded-[4px] px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 ${
                      active
                        ? 'bg-hijau font-semibold text-kertas'
                        : 'text-tinta hover:bg-kertas hover:text-hijau'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-garis p-4">
            <p className="text-xs font-semibold text-tinta">{staff.nama}</p>
            <p className="mt-0.5 text-xs text-ungu" data-testid="admin-current-role">
              Peran: {roleLabel}
            </p>
            <Link
              href="/"
              className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-hijau underline underline-offset-4 hover:text-ungu"
            >
              <span>Lihat Situs Publik</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="border-b border-garis bg-white">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <button
                  type="button"
                  data-testid="admin-btn-hamburger"
                  aria-label={mobileMenuOpen ? 'Tutup menu admin' : 'Buka menu admin'}
                  aria-expanded={mobileMenuOpen}
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[4px] border border-tinta text-tinta lg:hidden"
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-base font-semibold text-tinta sm:text-lg">
                    Panel Pengelola PKBM Bintang
                  </p>
                  <p className="truncate text-xs text-tinta-redup">
                    {staff.nama} · Peran {roleLabel}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <Link
                  href="/"
                  className="hidden min-h-[40px] items-center gap-1.5 rounded-[4px] border border-garis px-3 py-1.5 text-xs font-semibold text-tinta hover:border-hijau hover:text-hijau sm:inline-flex"
                >
                  <span>Halaman Publik</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  data-testid="admin-logout"
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-[4px] border border-merah px-3.5 py-2 text-sm font-semibold text-merah transition-colors duration-150 hover:bg-merah hover:text-kertas disabled:opacity-60"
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
                className="border-t border-garis bg-kertas-gelap px-4 py-3 lg:hidden"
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
                        className={`flex min-h-[44px] items-center gap-3 rounded-[4px] px-3.5 py-2 text-sm font-medium ${
                          active
                            ? 'bg-hijau font-semibold text-kertas'
                            : 'text-tinta hover:bg-kertas'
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
                    className="flex min-h-[44px] items-center gap-3 rounded-[4px] px-3.5 py-2 text-sm font-medium text-hijau"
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
