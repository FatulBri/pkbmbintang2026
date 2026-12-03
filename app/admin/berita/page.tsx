import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { NewsManager } from '@/components/admin/NewsManager';
import { getCurrentStaffSession } from '@/lib/auth/session';
import { getAllAdminNews } from '@/lib/data/admin-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kelola Berita',
};

export default async function AdminNewsPage() {
  const staff = await getCurrentStaffSession();
  if (!staff) redirect('/login');

  const items = await getAllAdminNews();
  return <NewsManager initialItems={items} />;
}
