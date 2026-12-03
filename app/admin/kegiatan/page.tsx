import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ActivitiesManager } from '@/components/admin/ActivitiesManager';
import { getCurrentStaffSession } from '@/lib/auth/session';
import { getAllAdminActivities } from '@/lib/data/admin-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kelola Kegiatan',
};

export default async function AdminActivitiesPage() {
  const staff = await getCurrentStaffSession();
  if (!staff) redirect('/login');

  const items = await getAllAdminActivities();
  return <ActivitiesManager initialItems={items} />;
}
