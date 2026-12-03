import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/AdminShell';
import { getCurrentStaffSession } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await getCurrentStaffSession();
  if (!staff) {
    redirect('/login');
  }

  return <AdminShell staff={staff}>{children}</AdminShell>;
}
