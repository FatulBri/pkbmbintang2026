import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getAdminStaffAccounts } from '@/lib/data/admin-queries';
import { getPreviewStore, hashPasswordScrypt } from '@/lib/preview/store';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { isSupabaseSchemaReady } from '@/lib/supabase/server';
import { createTutorSchema } from '@/lib/validation/admin';

export async function GET() {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const accounts = await getAdminStaffAccounts();
  return NextResponse.json(
    { ok: true, accounts },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: NextRequest) {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: 'Format data tidak valid.' }, { status: 400 });
  }

  const parsed = createTutorSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { ok: false, message: 'Periksa kembali data akun tutor.', fieldErrors },
      { status: 400 }
    );
  }

  const nama = parsed.data.nama;
  const email = parsed.data.email.trim().toLowerCase();
  const password = parsed.data.password;

  if (await isSupabaseSchemaReady()) {
    const supabaseAdmin = createAdminSupabaseClient();
    if (!supabaseAdmin) {
      return NextResponse.json(
        {
          ok: false,
          message:
            'Kunci layanan Supabase (SUPABASE_SERVICE_ROLE_KEY) belum dikonfigurasi di server.',
        },
        { status: 500 }
      );
    }

    const { data: createdUser, error: authErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { nama, peran: 'tutor' },
    });

    if (authErr || !createdUser.user) {
      const isDuplicate =
        authErr?.message?.toLowerCase().includes('already') ||
        authErr?.message?.toLowerCase().includes('registered');
      return NextResponse.json(
        {
          ok: false,
          message: isDuplicate
            ? 'Email tersebut sudah terdaftar di sistem.'
            : 'Gagal membuat akun tutor baru.',
          fieldErrors: isDuplicate ? { email: 'Email sudah digunakan.' } : undefined,
        },
        { status: isDuplicate ? 409 : 500 }
      );
    }

    const { data: profile, error: profileErr } = await supabaseAdmin
      .from('profiles')
      .upsert(
        {
          id: createdUser.user.id,
          nama,
          email,
          peran: 'tutor',
          aktif: true,
        },
        { onConflict: 'id' }
      )
      .select('id, nama, email, peran, aktif, created_at')
      .single();

    if (profileErr) {
      await supabaseAdmin.auth.admin.deleteUser(createdUser.user.id);
      return NextResponse.json(
        { ok: false, message: 'Gagal menyimpan profil akun tutor.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, account: profile }, { status: 201 });
  }

  const store = getPreviewStore();
  if (store.users.some((u) => u.email.toLowerCase() === email)) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Email tersebut sudah terdaftar di sistem.',
        fieldErrors: { email: 'Email sudah digunakan.' },
      },
      { status: 409 }
    );
  }

  const { salt, hash } = hashPasswordScrypt(password);
  const created = {
    id: `preview-tutor-${crypto.randomUUID().slice(0, 8)}`,
    nama,
    email,
    peran: 'tutor' as const,
    aktif: true,
    passwordSalt: salt,
    passwordHash: hash,
    created_at: new Date().toISOString(),
  };
  store.users.push(created);

  return NextResponse.json(
    {
      ok: true,
      account: {
        id: created.id,
        nama: created.nama,
        email: created.email,
        peran: created.peran,
        aktif: created.aktif,
        created_at: created.created_at,
      },
    },
    { status: 201 }
  );
}
