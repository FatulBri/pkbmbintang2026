import React from 'react';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import {
  buildWhatsAppUrl,
  getKontakContent,
  getProfilContent,
  getPrograms,
} from '@/lib/data/public-queries';
import { getUserPreferences } from '@/lib/i18n-server';

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const [{ locale, theme }, kontak, profil, programs] = await Promise.all([
    getUserPreferences(),
    getKontakContent(),
    getProfilContent(),
    getPrograms(),
  ]);

  const resolvedWaUrl = buildWhatsAppUrl(kontak.whatsapp_tautan);
  const whatsappDigits = resolvedWaUrl?.match(/^https:\/\/wa\.me\/(\d+)/)?.[1] ?? '';

  return (
    <div className="flex min-h-screen flex-col bg-kertas text-tinta">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[4px] focus:bg-hijau focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-kertas"
      >
        {locale === 'en' ? 'Skip to main content' : 'Lewati ke konten utama'}
      </a>
      <SiteHeader locale={locale} theme={theme} />
      <main id="konten-utama" className="flex-1">
        {children}
      </main>
      <SiteFooter kontak={kontak} profil={profil} programs={programs} locale={locale} />
      <ChatWidget
        whatsappDigits={whatsappDigits}
        contactEmail={kontak.email}
        locale={locale}
      />
    </div>
  );
}
