import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getAdminRegistrations } from '@/lib/data/admin-queries';
import { buildRegistrationsCsv } from '@/lib/utils/csv';

export async function GET(req: NextRequest) {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(req.url);
  const rows = await getAdminRegistrations({
    q: searchParams.get('q') ?? undefined,
    program: searchParams.get('program') ?? undefined,
    status: searchParams.get('status') ?? undefined,
  });

  const csvBody = buildRegistrationsCsv(rows);
  const dateStamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="pendaftar-pkbm-bintang-${dateStamp}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
