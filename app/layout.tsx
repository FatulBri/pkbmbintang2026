import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { getUserPreferences } from '@/lib/i18n-server';
import './globals.css';

const lora = localFont({
  src: './fonts/Lora.ttf',
  weight: '400 700',
  variable: '--font-lora',
  display: 'swap',
});

const manrope = localFont({
  src: './fonts/Manrope.ttf',
  weight: '400 700',
  variable: '--font-manrope',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'PKBM Bintang Kabupaten Tangerang',
    template: '%s | PKBM Bintang',
  },
  description:
    'Sistem informasi resmi dan formulir pra-pendaftaran satu pintu PKBM Bintang, Kecamatan Tigaraksa, Kabupaten Tangerang.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, theme } = await getUserPreferences();

  return (
    <html
      lang={locale}
      data-theme={theme}
      className={`${lora.variable} ${manrope.variable}`}
    >
      <body className="min-h-screen bg-kertas text-tinta font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
