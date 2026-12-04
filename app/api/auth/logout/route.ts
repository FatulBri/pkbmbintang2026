import { NextRequest, NextResponse } from 'next/server';
import {
  buildPreviewCookieOptions,
  isSameOriginHeaders,
  PREVIEW_SESSION_COOKIE,
} from '@/lib/auth/session';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  if (!isSameOriginHeaders(req.headers)) {
    return NextResponse.json(
      { ok: false, message: 'Asal permintaan keluar tidak diizinkan.' },
      { status: 403 }
    );
  }

  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  }

  const res = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  res.cookies.set(PREVIEW_SESSION_COOKIE, '', {
    ...buildPreviewCookieOptions(req),
    maxAge: 0,
  });
  return res;
}
