import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StyleguideClient } from '@/components/styleguide/StyleguideClient';
import { getCurrentStaffSession } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Styleguide Sistem Desain',
  description: 'Panduan komponen visual dan token desain PKBM Bintang.',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function StyleguidePage() {
  const staff = await getCurrentStaffSession();
  const isAllowedAdmin = staff?.peran === 'admin';
  const explicitlyEnabled = process.env.NEXT_PUBLIC_ALLOW_STYLEGUIDE === 'true';

  if (!isAllowedAdmin && !explicitlyEnabled) {
    notFound();
  }

  return <StyleguideClient />;
}

