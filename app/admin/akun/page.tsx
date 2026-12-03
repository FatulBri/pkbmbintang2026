import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ForbiddenView } from '@/components/admin/ForbiddenView';
import { TutorsManager } from '@/components/admin/TutorsManager';
import { getCurrentStaffSession } from '@/lib/auth/session';
import { getAdminStaffAccounts } from '@/lib/data/admin-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kelola Akun Tutor',
};

export default async function AdminTutorsPage() {
  const staff = await getCurrentStaffSession();
  if (!staff) redirect('/login');
  if (staff.peran !== 'admin') {
    return <ForbiddenView />;
  }

  const accounts = await getAdminStaffAccounts();
  return <TutorsManager initialAccounts={accounts} />;
}
