import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/auth/LoginForm';
import { getCurrentStaffSession } from '@/lib/auth/session';
import { getPreviewStore } from '@/lib/preview/store';
import { isSupabaseConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Masuk Panel Admin',
  description: 'Halaman masuk resmi pengurus dan tutor PKBM Bintang Kabupaten Tangerang.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reason?: string }>;
}) {
  const staff = await getCurrentStaffSession();
  if (staff) {
    redirect('/admin');
  }

  const sp = await searchParams;
  const supabaseConfigured = isSupabaseConfigured();
  const initialNeedsBootstrap = !supabaseConfigured && getPreviewStore().users.length === 0;

  return (
    <LoginForm
      previewMode={!supabaseConfigured}
      initialNeedsBootstrap={initialNeedsBootstrap}
      nextPath={sp.next || '/admin'}
      initialReason={sp.reason}
    />
  );
}
