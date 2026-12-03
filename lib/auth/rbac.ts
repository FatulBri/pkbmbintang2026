import type { UserRole } from '@/lib/types';

export const PREVIEW_SESSION_COOKIE = 'pkbm_preview_session';

export const ADMIN_ONLY_PREFIXES = [
  '/admin/pendaftar',
  '/admin/akun',
  '/admin/konten',
  '/admin/basis-pengetahuan',
  '/admin/log-chatbot',
];

export function isAdminOnlyPath(pathname: string): boolean {
  return ADMIN_ONLY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export interface PreviewTokenPayload {
  id: string;
  peran: UserRole;
  exp: number;
}

export function decodePreviewTokenPayload(token: string): {
  payloadStr: string;
  payload: PreviewTokenPayload;
  sigHex: string;
} | null {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigHex] = parts;
  if (!payloadB64 || !sigHex || !/^[a-f0-9]{64}$/i.test(sigHex)) return null;

  try {
    const normalized = payloadB64.replace(/-/g, '+').replace(/_/g, '/');
    const jsonText = atob(normalized);
    const parsed = JSON.parse(jsonText) as Partial<PreviewTokenPayload>;
    if (
      !parsed ||
      typeof parsed.id !== 'string' ||
      (parsed.peran !== 'admin' && parsed.peran !== 'tutor') ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return {
      payloadStr: payloadB64,
      payload: { id: parsed.id, peran: parsed.peran, exp: parsed.exp },
      sigHex: sigHex.toLowerCase(),
    };
  } catch {
    return null;
  }
}

export async function verifyPreviewTokenWithWebCrypto(
  token: string,
  secret: string
): Promise<PreviewTokenPayload | null> {
  const decoded = decodePreviewTokenPayload(token);
  if (!decoded) return null;

  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signature = await crypto.subtle.sign('HMAC', key, enc.encode(decoded.payloadStr));
    const expectedHex = Array.from(new Uint8Array(signature))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    if (expectedHex.length !== decoded.sigHex.length) return null;
    let diff = 0;
    for (let i = 0; i < expectedHex.length; i += 1) {
      diff |= expectedHex.charCodeAt(i) ^ decoded.sigHex.charCodeAt(i);
    }
    return diff === 0 ? decoded.payload : null;
  } catch {
    return null;
  }
}
