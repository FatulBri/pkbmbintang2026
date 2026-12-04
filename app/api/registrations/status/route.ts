import { NextRequest, NextResponse } from 'next/server';
import { isSameOriginHeaders } from '@/lib/auth/session';
import { getPreviewStore } from '@/lib/preview/store';
import {
  checkRateLimit,
  getClientIpFromHeaders,
  type RateLimitBucket,
} from '@/lib/security/rate-limit';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { isSupabaseConfigured, isSupabaseSchemaReady } from '@/lib/supabase/server';
import type { RegistrationStatus } from '@/lib/types';
import {
  maskApplicantName,
  registrationStatusLookupSchema,
} from '@/lib/validation/registration';

const statusLookupRateMap = new Map<string, RateLimitBucket>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 12;

const STATUS_RINGKAS_MAP: Record<RegistrationStatus, string> = {
  Baru: 'Pengajuan pra-pendaftaran Anda telah diterima dan sedang menunggu antrean pemeriksaan awal oleh pengurus PKBM Bintang.',
  Dihubungi:
    'Pengurus telah menjadwalkan atau menghubungi nomor WhatsApp wali/pendaftar untuk proses verifikasi berkas fisik.',
  Terverifikasi:
    'Berkas pra-pendaftaran Anda telah terverifikasi. Silakan ikuti arahan jadwal orientasi dan daftar ulang dari pengurus.',
  Ditolak:
    'Pengajuan belum dapat diproses atau dibatalkan. Hubungi pengurus PKBM Bintang melalui email atau Instagram untuk konfirmasi lebih lanjut.',
};

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
};

export async function POST(req: NextRequest) {
  if (!isSameOriginHeaders(req.headers)) {
    return NextResponse.json(
      { ok: false, message: 'Asal permintaan tidak diizinkan.' },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const ip = getClientIpFromHeaders(req.headers);
  const rateResult = checkRateLimit(
    statusLookupRateMap,
    ip,
    MAX_REQUESTS_PER_WINDOW,
    RATE_WINDOW_MS
  );

  if (!rateResult.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Terlalu banyak percobaan pengecekan status dari jaringan Anda. Silakan tunggu beberapa menit sebelum mencoba lagi.',
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(rateResult.retryAfterSeconds),
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Format permintaan tidak valid.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = registrationStatusLookupSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<'nomor_referensi' | 'tanggal_lahir', string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as 'nomor_referensi' | 'tanggal_lahir' | undefined;
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        ok: false,
        message: 'Periksa kembali format nomor referensi dan tanggal lahir Anda.',
        fieldErrors,
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const { nomor_referensi, tanggal_lahir } = parsed.data;
  const schemaReady = await isSupabaseSchemaReady();

  if (isSupabaseConfigured() && !schemaReady) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Basis data sedang tidak dapat diakses. Silakan coba pengecekan kembali beberapa saat lagi.',
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let matched:
    | {
        nomor_referensi: string;
        nama_calon: string;
        program: string;
        status: RegistrationStatus;
        created_at: string;
        updated_at?: string | null;
      }
    | null = null;

  if (schemaReady) {
    const adminClient = createAdminSupabaseClient();
    if (!adminClient) {
      return NextResponse.json(
        {
          ok: false,
          message:
            'Layanan pengecekan status daring belum aktif pada peladen. Silakan hubungi pengurus melalui email yang tercantum di halaman Kontak.',
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const { data, error } = await adminClient
      .from('registrations')
      .select('nomor_referensi, nama_calon, program, status, created_at, updated_at')
      .eq('nomor_referensi', nomor_referensi)
      .eq('tanggal_lahir', tanggal_lahir)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          message: 'Terjadi kendala saat memeriksa data pendaftaran. Silakan coba beberapa saat lagi.',
        },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    if (data) {
      matched = data as {
        nomor_referensi: string;
        nama_calon: string;
        program: string;
        status: RegistrationStatus;
        created_at: string;
        updated_at?: string | null;
      };
    }
  } else {
    const found = getPreviewStore().registrations.find(
      (item) =>
        item.nomor_referensi.toUpperCase() === nomor_referensi &&
        item.tanggal_lahir === tanggal_lahir
    );
    if (found) {
      matched = {
        nomor_referensi: found.nomor_referensi,
        nama_calon: found.nama_calon,
        program: found.program,
        status: found.status,
        created_at: found.created_at,
        updated_at: found.updated_at,
      };
    }
  }

  if (!matched) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Data pendaftaran tidak ditemukan. Periksa kembali nomor referensi dan tanggal lahir Anda.',
      },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  const statusKey: RegistrationStatus =
    matched.status in STATUS_RINGKAS_MAP ? matched.status : 'Baru';

  return NextResponse.json(
    {
      ok: true,
      data: {
        nomor_referensi: matched.nomor_referensi,
        nama_inisial: maskApplicantName(matched.nama_calon),
        program: matched.program,
        status: statusKey,
        catatan_ringkas: STATUS_RINGKAS_MAP[statusKey],
        created_at: matched.created_at,
        updated_at: matched.updated_at ?? matched.created_at,
      },
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
