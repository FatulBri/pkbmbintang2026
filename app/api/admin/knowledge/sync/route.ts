import { NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { syncSiteContentToKnowledge } from '@/lib/data/knowledge-sync';

export async function POST() {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const result = await syncSiteContentToKnowledge(['profil', 'info_pendaftaran', 'kontak']);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: 'Gagal menyinkronkan konten situs ke basis pengetahuan.' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    updatedCount: result.updatedCount,
    items: result.entries,
    message: `${result.updatedCount} entri pengetahuan resmi berhasil disinkronkan dari Profil, Info Pendaftaran, dan Kontak.`,
  });
}
