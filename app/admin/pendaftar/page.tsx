import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ForbiddenView } from '@/components/admin/ForbiddenView';
import { RegistrationsManager } from '@/components/admin/RegistrationsManager';
import { getCurrentStaffSession } from '@/lib/auth/session';
import { getAdminRegistrations, getAllAdminPrograms } from '@/lib/data/admin-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Daftar Pendaftar',
};

export default async function AdminRegistrationsPage() {
  const staff = await getCurrentStaffSession();
  if (!staff) redirect('/login');
  if (staff.peran !== 'admin') {
    return <ForbiddenView />;
  }

  const [items, programs] = await Promise.all([
    getAdminRegistrations(),
    getAllAdminPrograms(),
  ]);
  const programOptions = Array.from(
    new Set([...programs.map((p) => p.nama), ...items.map((r) => r.program)])
  );

  return <RegistrationsManager initialItems={items} programOptions={programOptions} />;
}
