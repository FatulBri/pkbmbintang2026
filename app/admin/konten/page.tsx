import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ContentManager } from '@/components/admin/ContentManager';
import { ForbiddenView } from '@/components/admin/ForbiddenView';
import { getCurrentStaffSession } from '@/lib/auth/session';
import { getAllAdminPrograms, getAllAdminSiteContent } from '@/lib/data/admin-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kelola Konten & Program',
};

export default async function AdminContentPage() {
  const staff = await getCurrentStaffSession();
  if (!staff) redirect('/login');
  if (staff.peran !== 'admin') {
    return <ForbiddenView />;
  }

  const [siteContent, programs] = await Promise.all([
    getAllAdminSiteContent(),
    getAllAdminPrograms(),
  ]);

  return (
    <ContentManager
      initialBeranda={siteContent.beranda}
      initialProfil={siteContent.profil}
      initialInfo={siteContent.info_pendaftaran}
      initialKontak={siteContent.kontak}
      initialPrograms={programs}
    />
  );
}
