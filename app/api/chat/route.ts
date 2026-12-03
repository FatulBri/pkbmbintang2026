import { NextRequest, NextResponse } from 'next/server';
import { ERROR_MESSAGE, handleChatMessage } from '@/lib/chatbot/service';
import { recordAnonymousChatLog } from '@/lib/data/admin-queries';
import { chatRequestSchema } from '@/lib/validation/chat';

interface ChatRateBucket {
  count: number;
  resetAt: number;
}

const RATE_WINDOW_MS = 60 * 1000;
const MAX_CHAT_REQUESTS_PER_MINUTE = 30;

const globalRateContainer = globalThis as typeof globalThis & {
  __pkbmChatRateLimitMap?: Map<string, ChatRateBucket>;
};

function getRateLimitMap(): Map<string, ChatRateBucket> {
  if (!globalRateContainer.__pkbmChatRateLimitMap) {
    globalRateContainer.__pkbmChatRateLimitMap = new Map<string, ChatRateBucket>();
  }
  return globalRateContainer.__pkbmChatRateLimitMap;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return req.headers.get('x-real-ip') || 'unknown';
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const now = Date.now();
  const rateMap = getRateLimitMap();

  const bucket = rateMap.get(ip);
  if (bucket && bucket.resetAt > now) {
    if (bucket.count >= MAX_CHAT_REQUESTS_PER_MINUTE) {
      return NextResponse.json(
        {
          jenis_hasil: 'galat',
          pesan:
            'Terlalu banyak pertanyaan dalam waktu singkat. Mohon tunggu sebentar atau hubungi pengurus PKBM Bintang melalui WhatsApp.',
        },
        { status: 429 }
      );
    }
    bucket.count += 1;
  } else {
    rateMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      {
        jenis_hasil: 'galat',
        pesan: 'Format permintaan tidak valid. Silakan tulis ulang pertanyaan Anda.',
      },
      { status: 400 }
    );
  }

  const parsed = chatRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        jenis_hasil: 'galat',
        pesan: parsed.error.issues[0]?.message || 'Pertanyaan tidak valid.',
      },
      { status: 400 }
    );
  }

  const question = parsed.data.pesan;

  try {
    const result = await handleChatMessage(question);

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
      { status: 200 }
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
        pesan: ERROR_MESSAGE,
      },
      { status: 200 }
    );
  }
}
