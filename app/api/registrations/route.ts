import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getPrograms } from '@/lib/data/public-queries';
import { getPreviewStore } from '@/lib/preview/store';
import {
  checkRateLimit,
  getClientIpFromHeaders,
  type RateLimitBucket,
} from '@/lib/security/rate-limit';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
  isSupabaseSchemaReady,
} from '@/lib/supabase/server';
import {
  normalizeWhatsAppNumber,
  registrationSchema,
  type RegistrationFieldName,
} from '@/lib/validation/registration';

const ipRateLimitMap = new Map<string, RateLimitBucket>();
const recentSubmissionMap = new Map<string, number>();

const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const DUPLICATE_COOLDOWN_MS = 20 * 1000;

function pruneRecentSubmissions(now: number) {
  if (recentSubmissionMap.size < 2000) return;
  for (const [k, ts] of recentSubmissionMap.entries()) {
    if (now - ts >= DUPLICATE_COOLDOWN_MS) {
      recentSubmissionMap.delete(k);
    }
  }
}

function generateReferenceNumber(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  return `REG-${y}${m}${d}-${suffix}`;
}

export async function POST(req: NextRequest) {
  const ip = getClientIpFromHeaders(req.headers);
  const now = Date.now();
  pruneRecentSubmissions(now);

  const rateResult = checkRateLimit(
    ipRateLimitMap,
    ip,
    MAX_REQUESTS_PER_WINDOW,
    RATE_WINDOW_MS,
    now
  );
  if (!rateResult.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Terlalu banyak percobaan pengiriman dari alamat jaringan Anda. Silakan tunggu beberapa menit sebelum mencoba lagi.',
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
      { ok: false, message: 'Format data formulir tidak valid.' },
      { status: 400 }
    );
  }

  const parsed = registrationSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<RegistrationFieldName, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as RegistrationFieldName | undefined;
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        ok: false,
        message: 'Periksa kembali kolom yang masih belum sesuai.',
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const valid = parsed.data;
  const activePrograms = await getPrograms();
  const matchedProgram = activePrograms.find((item) => item.nama === valid.program);
  if (!matchedProgram) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Program yang dipilih tidak tersedia saat ini.',
        fieldErrors: {
          program: `Pilih salah satu program yang tersedia (${activePrograms
            .map((p) => p.nama)
            .join(', ')}).`,
        },
      },
      { status: 400 }
    );
  }

  const normalizedWa = normalizeWhatsAppNumber(valid.no_whatsapp);

  const fingerprint = `${ip}:${valid.nama_calon.toLowerCase()}:${valid.tanggal_lahir}:${matchedProgram.nama}:${normalizedWa}`;
  const lastSubmittedAt = recentSubmissionMap.get(fingerprint);
  if (lastSubmittedAt && now - lastSubmittedAt < DUPLICATE_COOLDOWN_MS) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Pengiriman baru saja diproses. Mohon tunggu sebentar dan jangan mengirim formulir dua kali.',
      },
      { status: 429 }
    );
  }
  recentSubmissionMap.set(fingerprint, now);

  const nomorReferensi = generateReferenceNumber();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    matchedProgram.id
  );
  const payloadToInsert = {
    nomor_referensi: nomorReferensi,
    nama_calon: valid.nama_calon,
    tanggal_lahir: valid.tanggal_lahir,
    ...(isUuid ? { program_id: matchedProgram.id } : {}),
    program: matchedProgram.nama,
    nama_wali: valid.nama_wali,
    no_whatsapp: normalizedWa,
    alamat: valid.alamat,
    persetujuan_data: true,
    status: 'Baru' as const,
  };

  const schemaReady = await isSupabaseSchemaReady();
  if (isSupabaseConfigured() && !schemaReady) {
    recentSubmissionMap.delete(fingerprint);
    return NextResponse.json(
      {
        ok: false,
        message:
          'Basis data sedang tidak dapat diakses. Data Anda belum tersimpan; silakan coba lagi beberapa saat.',
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const supabase = schemaReady
    ? createAdminSupabaseClient() ?? createPublicSupabaseClient()
    : null;

  if (supabase) {
    const { error } = await supabase.from('registrations').insert(payloadToInsert);
    if (error) {
      recentSubmissionMap.delete(fingerprint);
      return NextResponse.json(
        {
          ok: false,
          message:
            'Terjadi kendala saat menyimpan pendaftaran ke basis data. Silakan coba beberapa saat lagi atau hubungi pengurus.',
        },
        { status: 500 }
      );
    }
  } else {
    const timestamp = new Date().toISOString();
    getPreviewStore().registrations.unshift({
      id: `reg-${crypto.randomUUID()}`,
      nomor_referensi: nomorReferensi,
      nama_calon: valid.nama_calon,
      tanggal_lahir: valid.tanggal_lahir,
      program_id: matchedProgram.id,
      program: matchedProgram.nama,
      nama_wali: valid.nama_wali,
      no_whatsapp: normalizedWa,
      alamat: valid.alamat,
      persetujuan_data: true,
      status: 'Baru',
      catatan_admin: null,
      created_at: timestamp,
      updated_at: timestamp,
    });
  }

  return NextResponse.json(
    {
      ok: true,
      nomor_referensi: nomorReferensi,
      nama_calon: valid.nama_calon,
      program: matchedProgram.nama,
    },
    { status: 201 }
  );
}
