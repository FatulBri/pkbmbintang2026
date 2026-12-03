import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ForbiddenView } from '@/components/admin/ForbiddenView';
import { KnowledgeManager } from '@/components/admin/KnowledgeManager';
import { getCurrentStaffSession } from '@/lib/auth/session';
import { getAdminKnowledgeEntries } from '@/lib/data/admin-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Basis Pengetahuan Chatbot',
};

export default async function AdminKnowledgePage() {
  const staff = await getCurrentStaffSession();
  if (!staff) redirect('/login');
  if (staff.peran !== 'admin') {
    return <ForbiddenView />;
  }

  const entries = await getAdminKnowledgeEntries();
  return <KnowledgeManager initialItems={entries} />;
}
