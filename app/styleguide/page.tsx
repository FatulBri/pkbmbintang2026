import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StyleguideClient } from '@/components/styleguide/StyleguideClient';

export const metadata: Metadata = {
  title: 'Styleguide Sistem Desain',
  description: 'Panduan komponen visual dan token desain PKBM Bintang.',
};

export default function StyleguidePage() {
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.NEXT_PUBLIC_ALLOW_STYLEGUIDE !== 'true'
  ) {
    notFound();
  }

  return <StyleguideClient />;
}
