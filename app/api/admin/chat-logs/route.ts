import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getAdminChatLogs } from '@/lib/data/admin-queries';
import type { ChatResultType } from '@/lib/types';

export async function GET(req: NextRequest) {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const jenisParam = req.nextUrl.searchParams.get('jenis') ?? 'semua';
  const validFilter: ChatResultType | 'semua' =
    jenisParam === 'terjawab' ||
    jenisParam === 'fallback' ||
    jenisParam === 'biaya' ||
    jenisParam === 'galat'
      ? jenisParam
      : 'semua';

  const logs = await getAdminChatLogs(validFilter);
  return NextResponse.json({ ok: true, items: logs });
}
