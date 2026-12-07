'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandMark';
import { t, type MessageKey } from '@/lib/i18n';
import { LOCALE_COOKIE, THEME_COOKIE, type Locale, type Theme } from '@/lib/preferences';

const NAV_ITEMS = [
  { href: '/', key: 'navHome', testId: 'nav-menu-beranda', mobileTestId: 'mobile-nav-menu-beranda' },
  { href: '/profil', key: 'navProfile', testId: 'nav-menu-profil', mobileTestId: 'mobile-nav-menu-profil' },
  { href: '/program', key: 'navPrograms', testId: 'nav-menu-program', mobileTestId: 'mobile-nav-menu-program' },
  { href: '/berita', key: 'navNews', testId: 'nav-menu-berita', mobileTestId: 'mobile-nav-menu-berita' },
  { href: '/kegiatan', key: 'navActivities', testId: 'nav-menu-kegiatan', mobileTestId: 'mobile-nav-menu-kegiatan' },
  {
    href: '/pendaftaran/informasi',
    key: 'navRegistration',
    testId: 'nav-menu-pendaftaran',
    mobileTestId: 'mobile-nav-menu-pendaftaran',
  },
  { href: '/kontak', key: 'navContact', testId: 'nav-menu-kontak', mobileTestId: 'mobile-nav-menu-kontak' },
] satisfies {
  href: string;
  key: MessageKey;
  testId: string;
  mobileTestId: string;
}[];

function setPreferenceCookie(name: string, value: string) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export function SiteHeader({ locale, theme }: { locale: Locale; theme: Theme }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState(theme);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        menuButton.current?.focus();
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

  const preferenceControls = (placement: 'desktop' | 'mobile') => (
    <div
      role="group"
      aria-label={t(locale, 'localeControl')}
      className={`flex items-center gap-2 ${placement === 'desktop' ? 'hidden xl:flex' : 'xl:hidden'}`}
    >
      <div className="inline-flex items-center rounded-xl border border-garis bg-kertas p-0.5">
        {(['id', 'en'] as const).map((option) => (
          <button
            key={option}
            type="button"
            disabled={!ready}
            lang={option}
            aria-pressed={locale === option}
            onClick={() => {
              if (locale === option) return;
              setPreferenceCookie(LOCALE_COOKIE, option);
              window.location.reload();
            }}
            className={`min-h-[36px] min-w-[38px] rounded-lg px-2 text-xs font-semibold transition-colors ${
              locale === option ? 'bg-hijau text-kertas' : 'text-tinta hover:bg-kertas-gelap'
            }`}
          >
            {option.toUpperCase()}
          </button>
        ))}
      </div>
      <button
        type="button"
            disabled={!ready}
        aria-label={t(locale, currentTheme === 'dark' ? 'themeToLight' : 'themeToDark')}
        title={t(locale, currentTheme === 'dark' ? 'themeToLight' : 'themeToDark')}
        onClick={() => {
          const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
          setCurrentTheme(nextTheme);
          document.documentElement.dataset.theme = nextTheme;
          document.documentElement.style.colorScheme = nextTheme;
          setPreferenceCookie(THEME_COOKIE, nextTheme);
        }}
        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-garis bg-kertas text-tinta transition-colors hover:bg-kertas-gelap"
      >
        {currentTheme === 'dark' ? (
          <Sun aria-hidden="true" className="h-4 w-4" />
        ) : (
          <Moon aria-hidden="true" className="h-4 w-4" />
        )}
      </button>
    </div>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-garis/80 bg-kertas/95 shadow-[0_8px_28px_rgba(23,43,35,0.06)] backdrop-blur-xl">
      <div className="h-1 w-full bg-gradient-to-r from-hijau via-emas to-ungu" />
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-2 px-2 py-2.5 min-[360px]:px-4 sm:px-6 lg:gap-6 xl:px-8">
        {/* Zona 1: Wordmark + Logo */}
        <Link
          href="/"
          data-testid="nav-logo"
          className="flex shrink-0 items-center gap-1.5 whitespace-nowrap font-sans text-base min-[360px]:gap-2.5 min-[360px]:text-lg font-extrabold uppercase tracking-[0.035em] text-ungu transition-colors duration-150 hover:text-hijau sm:text-xl"
        >
          <BrandLogo size="sm" />
          <span className="flex flex-col leading-none">
            <span>PKBM BINTANG</span>
            <span className="mt-1 hidden font-sans text-[9px] font-semibold tracking-[0.18em] text-tinta-redup sm:block">
              TIGARAKSA · TANGERANG
            </span>
          </span>
        </Link>

        {/* Zona 2: Navigasi Desktop */}
        <nav
          aria-label={t(locale, 'navLabel')}
          className="hidden items-center gap-3 text-[13px] font-medium text-tinta xl:flex 2xl:gap-5"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                data-testid={item.testId}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 border-b-2 py-2 transition-colors duration-150 ${
                  active
                    ? 'border-hijau font-semibold text-hijau'
                    : 'border-transparent text-tinta-redup hover:border-hijau hover:text-tinta'
                }`}
              >
                {t(locale, item.key)}
              </Link>
            );
          })}
        </nav>

        {/* Zona 3: Tombol Daftar (selalu tampil) & Tombol Hamburger (ponsel) */}
        <div className="flex shrink-0 items-center gap-2">
          {preferenceControls('desktop')}
          <Link
            href="/daftar"
            data-testid="nav-cta-daftar"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-hijau px-3 py-2.5 sm:px-5 text-sm font-semibold text-kertas shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-hijau-gelap hover:shadow-md"
          >
            {t(locale, 'navRegister')}
          </Link>

          <button
            type="button"
            disabled={!ready}
            ref={menuButton}
            data-testid="btn-hamburger"
            aria-label={t(locale, menuOpen ? 'navClose' : 'navOpen')}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-garis bg-kertas text-tinta transition-colors duration-150 hover:border-tinta hover:bg-kertas-gelap xl:hidden"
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
          aria-label={t(locale, 'mobileNavLabel')}
          className="max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-t border-garis bg-kertas-gelap shadow-xl xl:hidden"
        >
          <div className="mx-auto max-w-7xl divide-y divide-garis px-4 py-2 sm:px-6 xl:px-8">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-testid={item.mobileTestId}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[48px] items-center justify-between py-2.5 text-base font-medium transition-colors duration-150 ${
                    active ? 'font-semibold text-hijau' : 'text-tinta hover:text-hijau'
                  }`}
                >
                  <span>{t(locale, item.key)}</span>
                  {active && (
                    <span className="text-xs font-semibold text-ungu">
                      {t(locale, 'navActive')}
                    </span>
                  )}
                </Link>
              );
            })}
            <div className="flex items-center justify-between border-t border-garis py-3">
              <span className="text-xs font-semibold text-tinta-redup">
                {t(locale, 'localeControl')}
              </span>
              {preferenceControls('mobile')}
            </div>
            <div className="py-3">
              <Link
                href="/daftar"
                data-testid="mobile-nav-cta-daftar"
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-hijau px-4 py-2.5 text-base font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
              >
                {t(locale, 'navFillForm')}
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
