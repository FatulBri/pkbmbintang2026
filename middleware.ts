import { createServerClient } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';
import {
  decodePreviewTokenPayload,
  isAdminOnlyPath,
  PREVIEW_SESSION_COOKIE,
  verifyPreviewTokenWithWebCrypto,
} from '@/lib/auth/rbac';
import type { UserRole } from '@/lib/types';
import { isSupabaseSchemaReady } from '@/lib/supabase/readiness';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  if (await isSupabaseSchemaReady()) {
    let response = NextResponse.next({
      request: {
        headers: req.headers,
      },
    });

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return req.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => req.cookies.set(name, value));
            response = NextResponse.next({
              request: {
                headers: req.headers,
              },
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('peran, aktif')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError || !profile || !profile.aktif) {
      await supabase.auth.signOut();
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('reason', 'inactive');
      return NextResponse.redirect(loginUrl);
    }

    const role = profile.peran as UserRole;
    if (role !== 'admin' && role !== 'tutor') {
      const loginUrl = new URL('/login', req.url);
      return NextResponse.redirect(loginUrl);
    }

    if (role === 'tutor' && isAdminOnlyPath(pathname)) {
      const forbiddenUrl = new URL('/admin/terlarang', req.url);
      return NextResponse.rewrite(forbiddenUrl, { status: 403 });
    }

    return response;
  }

  // Mode pratinjau (tanpa kredensial Supabase): cek token cookie sesi pratinjau
  const previewToken = req.cookies.get(PREVIEW_SESSION_COOKIE)?.value;
  if (!previewToken) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const envSecret = process.env.SESSION_SECRET?.trim();
  const payload =
    envSecret && envSecret.length >= 16
      ? await verifyPreviewTokenWithWebCrypto(previewToken, envSecret)
      : decodePreviewTokenPayload(previewToken)?.payload ?? null;

  if (!payload) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('next', pathname);
    const redirectRes = NextResponse.redirect(loginUrl);
    redirectRes.cookies.delete(PREVIEW_SESSION_COOKIE);
    return redirectRes;
  }

  if (payload.peran === 'tutor' && isAdminOnlyPath(pathname)) {
    const forbiddenUrl = new URL('/admin/terlarang', req.url);
    return NextResponse.rewrite(forbiddenUrl, { status: 403 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
