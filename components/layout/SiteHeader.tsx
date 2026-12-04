'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandMark';

const NAV_ITEMS = [
  { href: '/', label: 'Beranda', testId: 'nav-menu-beranda', mobileTestId: 'mobile-nav-menu-beranda' },
  { href: '/profil', label: 'Profil', testId: 'nav-menu-profil', mobileTestId: 'mobile-nav-menu-profil' },
  { href: '/program', label: 'Program', testId: 'nav-menu-program', mobileTestId: 'mobile-nav-menu-program' },
  { href: '/berita', label: 'Berita', testId: 'nav-menu-berita', mobileTestId: 'mobile-nav-menu-berita' },
  { href: '/kegiatan', label: 'Kegiatan', testId: 'nav-menu-kegiatan', mobileTestId: 'mobile-nav-menu-kegiatan' },
  {
    href: '/pendaftaran/informasi',
    label: 'Pendaftaran',
    testId: 'nav-menu-pendaftaran',
    mobileTestId: 'mobile-nav-menu-pendaftaran',
  },
  { href: '/kontak', label: 'Kontak', testId: 'nav-menu-kontak', mobileTestId: 'mobile-nav-menu-kontak' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="border-b border-garis bg-kertas">
      <div className="h-1 w-full bg-hijau" />
      <div className="mx-auto flex min-h-[68px] max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:gap-8">
        {/* Zona 1: Wordmark + Logo */}
        <Link
          href="/"
          data-testid="nav-logo"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-serif text-lg font-semibold tracking-[-0.01em] text-ungu transition-colors duration-150 hover:text-hijau sm:text-xl"
        >
          <BrandLogo size="sm" />
          <span>PKBM Bintang</span>
        </Link>

        {/* Zona 2: Navigasi Desktop */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-5 text-[14px] font-medium text-tinta lg:flex xl:gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                data-testid={item.testId}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1.5 transition-colors duration-150 ${
                  active
                    ? 'border-hijau font-semibold text-hijau'
                    : 'border-transparent text-tinta-redup hover:border-hijau hover:text-tinta'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zona 3: Tombol Daftar (selalu tampil) & Tombol Hamburger (ponsel) */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/daftar"
            data-testid="nav-cta-daftar"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center whitespace-nowrap rounded-[4px] bg-hijau px-4 py-2 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap sm:px-5"
          >
            Daftar
          </Link>

          <button
            type="button"
            data-testid="btn-hamburger"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-garis bg-white text-tinta transition-colors duration-150 hover:border-tinta hover:bg-kertas-gelap lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.75} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Menu Drawer Ponsel */}
      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          data-testid="mobile-nav-drawer"
          aria-label="Navigasi ponsel"
          className="border-t border-garis bg-kertas-gelap lg:hidden"
        >
          <div className="mx-auto max-w-6xl divide-y divide-garis px-4 py-2 sm:px-6">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-testid={item.mobileTestId}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center justify-between py-2.5 text-base font-medium transition-colors duration-150 ${
                    active ? 'font-semibold text-hijau' : 'text-tinta hover:text-hijau'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="text-xs font-semibold text-ungu">Aktif</span>}
                </Link>
              );
            })}
            <div className="py-3">
              <Link
                href="/daftar"
                data-testid="mobile-nav-cta-daftar"
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[4px] bg-hijau px-4 py-2.5 text-base font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
              >
                Isi Formulir Pra-Pendaftaran
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
