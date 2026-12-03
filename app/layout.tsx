import type { Metadata } from 'next';
import { Fraunces, Public_Sans } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

const publicSans = Public_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-public-sans',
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${fraunces.variable} ${publicSans.variable}`}>
      <body className="min-h-screen bg-kertas text-tinta font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
