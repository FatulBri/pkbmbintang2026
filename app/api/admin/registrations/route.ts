import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getAdminRegistrations } from '@/lib/data/admin-queries';

export async function GET(req: NextRequest) {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(req.url);
  const items = await getAdminRegistrations({
    q: searchParams.get('q') ?? undefined,
    program: searchParams.get('program') ?? undefined,
    status: searchParams.get('status') ?? undefined,
  });

  return NextResponse.json(
    { ok: true, items },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
