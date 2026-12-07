import { NextRequest, NextResponse } from 'next/server';
import { handleChatMessage } from '@/lib/chatbot/service';
import { recordAnonymousChatLog } from '@/lib/data/admin-queries';
import { t } from '@/lib/i18n';
import { LOCALE_COOKIE, type Locale } from '@/lib/preferences';
import {
  checkRateLimit,
  getClientIpFromHeaders,
  type RateLimitBucket,
} from '@/lib/security/rate-limit';
import { chatRequestSchema } from '@/lib/validation/chat';

function getRequestLocale(req: NextRequest): Locale {
  return req.cookies.get(LOCALE_COOKIE)?.value === 'en' ? 'en' : 'id';
}

const RATE_WINDOW_MS = 60 * 1000;
const MAX_CHAT_REQUESTS_PER_MINUTE = 30;

const globalRateContainer = globalThis as typeof globalThis & {
  __pkbmChatRateLimitMap?: Map<string, RateLimitBucket>;
};

function getRateLimitMap(): Map<string, RateLimitBucket> {
  if (!globalRateContainer.__pkbmChatRateLimitMap) {
    globalRateContainer.__pkbmChatRateLimitMap = new Map<string, RateLimitBucket>();
  }
  return globalRateContainer.__pkbmChatRateLimitMap;
}

export async function POST(req: NextRequest) {
  const cookieLocale = getRequestLocale(req);
  const ip = getClientIpFromHeaders(req.headers);
  const rateResult = checkRateLimit(
    getRateLimitMap(),
    ip,
    MAX_CHAT_REQUESTS_PER_MINUTE,
    RATE_WINDOW_MS
  );
  if (!rateResult.allowed) {
    return NextResponse.json(
      {
        jenis_hasil: 'galat',
        pesan: t(cookieLocale, 'chatRateLimit'),
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateResult.retryAfterSeconds),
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
      {
        jenis_hasil: 'galat',
        pesan: t(cookieLocale, 'chatInvalidRequest'),
      },
      { status: 400 }
    );
  }

  const parsed = chatRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        jenis_hasil: 'galat',
        pesan:
          cookieLocale === 'id'
            ? parsed.error.issues[0]?.message || t('id', 'chatInvalidQuestion')
            : t('en', 'chatInvalidQuestion'),
      },
      { status: 400 }
    );
  }

  const question = parsed.data.pesan;
  const locale = parsed.data.locale ?? cookieLocale;

  try {
    const result = await handleChatMessage(question, locale);

    try {
      await recordAnonymousChatLog(question, result.jenis_hasil);
    } catch {
      // Kegagalan pencatatan log tidak boleh mengganggu respons ke pengunjung
    }

    return NextResponse.json(
      {
        jenis_hasil: result.jenis_hasil,
        pesan: result.pesan,
      },
      { status: result.jenis_hasil === 'galat' ? 503 : 200 }
    );
  } catch {
    try {
      await recordAnonymousChatLog(question, 'galat');
    } catch {
      // Abaikan jika penyimpanan log juga bermasalah
    }

    return NextResponse.json(
      {
        jenis_hasil: 'galat',
        pesan: t(locale, 'assistantError'),
      },
      { status: 503 }
    );
  }
}
