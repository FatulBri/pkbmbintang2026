import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  decodePreviewTokenPayload,
  PREVIEW_SESSION_COOKIE,
  type PreviewTokenPayload,
} from '@/lib/auth/rbac';
export { PREVIEW_SESSION_COOKIE };
import { getPreviewStore } from '@/lib/preview/store';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';
import type { StaffProfile, UserRole } from '@/lib/types';

export function isSameOriginHeaders(hdrs: Headers): boolean {
  const secFetchSite = hdrs.get('sec-fetch-site')?.toLowerCase();
  if (secFetchSite === 'cross-site') {
    return false;
  }

  const rawHost = hdrs.get('x-forwarded-host') || hdrs.get('host') || '';
  const targetHost = rawHost.split(',')[0]?.trim().toLowerCase();

  const origin = hdrs.get('origin');
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (!targetHost) return false;
      return originHost === targetHost;
    } catch {
      return false;
    }
  }

  const referer = hdrs.get('referer');
  if (referer && targetHost) {
    try {
      return new URL(referer).host.toLowerCase() === targetHost;
    } catch {
      return false;
    }
  }

  return true;
}

const globalSecretHolder = globalThis as typeof globalThis & {
  __pkbmPreviewSessionSecret?: string;
};

export function getNodeSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (!globalSecretHolder.__pkbmPreviewSessionSecret) {
    globalSecretHolder.__pkbmPreviewSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalSecretHolder.__pkbmPreviewSessionSecret;
}

export function signPreviewSessionToken(userId: string, peran: UserRole): string {
  const payload: PreviewTokenPayload = {
    id: userId,
    peran,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  const sigHex = crypto
    .createHmac('sha256', getNodeSessionSecret())
    .update(payloadB64)
    .digest('hex');
  return `${payloadB64}.${sigHex}`;
}

export function verifyPreviewSessionToken(token: string): PreviewTokenPayload | null {
  const decoded = decodePreviewTokenPayload(token);
  if (!decoded) return null;

  const expectedHex = crypto
    .createHmac('sha256', getNodeSessionSecret())
    .update(decoded.payloadStr)
    .digest('hex');

  const actualBuf = Buffer.from(decoded.sigHex, 'hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) return null;
  return decoded.payload;
}

export function buildPreviewCookieOptions(req: Request) {
  const forwardedProto = req.headers.get('x-forwarded-proto');
  const isHttps = forwardedProto === 'https' || req.url.startsWith('https://');
  return {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 12,
    secure: isHttps,
    sameSite: (isHttps ? 'none' : 'lax') as 'none' | 'lax',
    ...(isHttps ? { partitioned: true } : {}),
  };
}

export async function getCurrentStaffSession(): Promise<StaffProfile | null> {
  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return null;

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) return null;

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, nama, email, peran, aktif, created_at')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError || !profile || !profile.aktif) {
      return null;
    }

    return {
      id: profile.id,
      nama: profile.nama,
      email: profile.email || user.email || '',
      peran: profile.peran as UserRole,
      aktif: Boolean(profile.aktif),
      created_at: profile.created_at,
    };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(PREVIEW_SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = verifyPreviewSessionToken(token);
  if (!payload) return null;

  const store = getPreviewStore();
  const matchedUser = store.users.find((u) => u.id === payload.id);
  if (!matchedUser || !matchedUser.aktif) return null;

  return {
    id: matchedUser.id,
    nama: matchedUser.nama,
    email: matchedUser.email,
    peran: matchedUser.peran,
    aktif: matchedUser.aktif,
    created_at: matchedUser.created_at,
  };
}

export async function requireStaff(
  allowedRoles?: UserRole[]
): Promise<
  { ok: true; staff: StaffProfile } | { ok: false; response: NextResponse }
> {
  if (!isSameOriginHeaders(await headers())) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: 'Asal permintaan tidak diizinkan.' },
        { status: 403 }
      ),
    };
  }

  const staff = await getCurrentStaffSession();
  if (!staff) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: 'Sesi tidak valid atau telah berakhir. Silakan masuk kembali.' },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(staff.peran)) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: 'Akses ditolak. Menu atau aksi ini hanya tersedia untuk Admin.' },
        { status: 403 }
      ),
    };
  }

  return { ok: true, staff };
}
