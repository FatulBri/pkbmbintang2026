import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ChatLogsViewer } from '@/components/admin/ChatLogsViewer';
import { ForbiddenView } from '@/components/admin/ForbiddenView';
import { getCurrentStaffSession } from '@/lib/auth/session';
import { getAdminChatLogs } from '@/lib/data/admin-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Log Percakapan Chatbot',
};

export default async function AdminChatLogsPage() {
  const staff = await getCurrentStaffSession();
  if (!staff) redirect('/login');
  if (staff.peran !== 'admin') {
    return <ForbiddenView />;
  }

  const logs = await getAdminChatLogs();
  return <ChatLogsViewer initialLogs={logs} />;
}
