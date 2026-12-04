import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  buildPreviewCookieOptions,
  isSameOriginHeaders,
  PREVIEW_SESSION_COOKIE,
  signPreviewSessionToken,
} from '@/lib/auth/session';
import { getPreviewStore, hashPasswordScrypt } from '@/lib/preview/store';
import { isSupabaseSchemaReady } from '@/lib/supabase/server';
import { previewBootstrapSchema } from '@/lib/validation/admin';

export async function GET() {
  if (await isSupabaseSchemaReady()) {
    return NextResponse.json({ previewMode: false, needsBootstrap: false });
  }
  const store = getPreviewStore();
  return NextResponse.json({
    previewMode: true,
    needsBootstrap: store.users.length === 0,
  });
}

export async function POST(req: NextRequest) {
  if (!isSameOriginHeaders(req.headers)) {
    return NextResponse.json(
      { ok: false, message: 'Asal permintaan tidak diizinkan.' },
      { status: 403 }
    );
  }

  if (await isSupabaseSchemaReady()) {
    return NextResponse.json(
      { ok: false, message: 'Inisialisasi pratinjau nonaktif saat Supabase terhubung.' },
      { status: 403 }
    );
  }

  const store = getPreviewStore();
  if (store.users.length > 0) {
    return NextResponse.json(
      { ok: false, message: 'Akun awal pratinjau sudah dibuat sebelumnya.' },
      { status: 409 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: 'Format data tidak valid.' }, { status: 400 });
  }

  const parsed = previewBootstrapSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || 'Periksa kembali data akun awal.',
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const adminEmail = data.adminEmail.trim().toLowerCase();
  const tutorEmail = data.tutorEmail?.trim().toLowerCase() || '';

  if (tutorEmail && tutorEmail === adminEmail) {
    return NextResponse.json(
      { ok: false, message: 'Email admin dan tutor tidak boleh sama.' },
      { status: 400 }
    );
  }

  const adminCreds = hashPasswordScrypt(data.adminPassword);
  const now = new Date().toISOString();
  const adminId = `preview-admin-${crypto.randomUUID().slice(0, 8)}`;

  store.users.push({
    id: adminId,
    nama: data.adminNama,
    email: adminEmail,
    peran: 'admin',
    aktif: true,
    passwordSalt: adminCreds.salt,
    passwordHash: adminCreds.hash,
    created_at: now,
  });

  if (tutorEmail && data.tutorPassword) {
    const tutorCreds = hashPasswordScrypt(data.tutorPassword);
    store.users.push({
      id: `preview-tutor-${crypto.randomUUID().slice(0, 8)}`,
      nama: data.tutorNama?.trim() || 'Tutor PKBM Bintang',
      email: tutorEmail,
      peran: 'tutor',
      aktif: true,
      passwordSalt: tutorCreds.salt,
      passwordHash: tutorCreds.hash,
      created_at: now,
    });
  }

  const res = NextResponse.json(
    { ok: true, autoLoggedIn: Boolean(data.autoLogin) },
    { status: 201 }
  );

  if (data.autoLogin) {
    const token = signPreviewSessionToken(adminId, 'admin');
    res.cookies.set(PREVIEW_SESSION_COOKIE, token, buildPreviewCookieOptions(req));
  }

  return res;
}
