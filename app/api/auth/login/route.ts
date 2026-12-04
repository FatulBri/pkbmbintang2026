import { NextRequest, NextResponse } from 'next/server';
import {
  buildPreviewCookieOptions,
  isSameOriginHeaders,
  PREVIEW_SESSION_COOKIE,
  signPreviewSessionToken,
} from '@/lib/auth/session';
import { getPreviewStore, verifyPasswordScrypt } from '@/lib/preview/store';
import {
  checkRateLimit,
  getClientIpFromHeaders,
  type RateLimitBucket,
} from '@/lib/security/rate-limit';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';
import { loginSchema } from '@/lib/validation/admin';

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS_PER_IP = 15;
const MAX_LOGIN_ATTEMPTS_PER_ACCOUNT = 6;

const globalLoginRate = globalThis as typeof globalThis & {
  __pkbmLoginIpBuckets?: Map<string, RateLimitBucket>;
  __pkbmLoginAccountBuckets?: Map<string, RateLimitBucket>;
};

function getIpBuckets(): Map<string, RateLimitBucket> {
  if (!globalLoginRate.__pkbmLoginIpBuckets) {
    globalLoginRate.__pkbmLoginIpBuckets = new Map();
  }
  return globalLoginRate.__pkbmLoginIpBuckets;
}

function getAccountBuckets(): Map<string, RateLimitBucket> {
  if (!globalLoginRate.__pkbmLoginAccountBuckets) {
    globalLoginRate.__pkbmLoginAccountBuckets = new Map();
  }
  return globalLoginRate.__pkbmLoginAccountBuckets;
}

export async function POST(req: NextRequest) {
  if (!isSameOriginHeaders(req.headers)) {
    return NextResponse.json(
      { ok: false, message: 'Asal permintaan masuk tidak diizinkan.' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const clientIp = getClientIpFromHeaders(req.headers);
  const ipLimit = checkRateLimit(
    getIpBuckets(),
    clientIp,
    MAX_LOGIN_ATTEMPTS_PER_IP,
    LOGIN_WINDOW_MS
  );
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Terlalu banyak percobaan masuk. Tunggu beberapa menit sebelum mencoba lagi.',
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(ipLimit.retryAfterSeconds),
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Format permintaan masuk tidak valid.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const parsed = loginSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: 'Email atau kata sandi tidak sesuai.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const password = parsed.data.password;

  const accountLimit = checkRateLimit(
    getAccountBuckets(),
    `${clientIp}:${email}`,
    MAX_LOGIN_ATTEMPTS_PER_ACCOUNT,
    LOGIN_WINDOW_MS
  );
  if (!accountLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Terlalu banyak percobaan untuk akun ini. Silakan tunggu beberapa menit.',
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(accountLimit.retryAfterSeconds),
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { ok: false, message: 'Konfigurasi layanan autentikasi belum siap.' },
        { status: 500, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError || !signInData.user) {
      return NextResponse.json(
        { ok: false, message: 'Email atau kata sandi tidak sesuai.' },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, nama, peran, aktif')
      .eq('id', signInData.user.id)
      .maybeSingle();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { ok: false, message: 'Email atau kata sandi tidak sesuai.' },
        { status: 401 }
      );
    }

    if (!profile.aktif) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          ok: false,
          message: 'Akun Anda berstatus nonaktif dan tidak dapat masuk. Hubungi admin lembaga.',
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      ok: true,
      user: {
        id: profile.id,
        nama: profile.nama,
        peran: profile.peran,
      },
    });
  }

  const store = getPreviewStore();
  const user = store.users.find((item) => item.email.toLowerCase() === email);
  if (!user || !verifyPasswordScrypt(password, user.passwordSalt, user.passwordHash)) {
    return NextResponse.json(
      { ok: false, message: 'Email atau kata sandi tidak sesuai.' },
      { status: 401 }
    );
  }

  if (!user.aktif) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Akun Anda berstatus nonaktif dan tidak dapat masuk. Hubungi admin lembaga.',
      },
      { status: 403 }
    );
  }

  const token = signPreviewSessionToken(user.id, user.peran);
  const res = NextResponse.json({
    ok: true,
    user: {
      id: user.id,
      nama: user.nama,
      peran: user.peran,
    },
  });
  res.cookies.set(PREVIEW_SESSION_COOKIE, token, buildPreviewCookieOptions(req));
  return res;
}
