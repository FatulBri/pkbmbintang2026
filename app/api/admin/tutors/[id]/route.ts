import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getPreviewStore, hashPasswordScrypt } from '@/lib/preview/store';
import { isValidRecordId } from '@/lib/security/rate-limit';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { isSupabaseSchemaReady } from '@/lib/supabase/server';
import { updateTutorSchema } from '@/lib/validation/admin';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidRecordId(id)) {
    return NextResponse.json(
      { ok: false, message: 'ID akun tidak valid.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: 'Format data tidak valid.' }, { status: 400 });
  }

  const parsed = updateTutorSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || 'Data pembaruan akun tidak valid.',
      },
      { status: 400 }
    );
  }

  const { aktif, password, nama } = parsed.data;
  if (aktif === undefined && !password && !nama) {
    return NextResponse.json(
      { ok: false, message: 'Tidak ada perubahan yang dikirimkan.' },
      { status: 400 }
    );
  }

  if (id === auth.staff.id && aktif === false) {
    return NextResponse.json(
      { ok: false, message: 'Anda tidak dapat menonaktifkan akun Anda sendiri.' },
      { status: 400 }
    );
  }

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

    const { data: targetProfile } = await supabaseAdmin
      .from('profiles')
      .select('id, peran')
      .eq('id', id)
      .maybeSingle();

    if (!targetProfile) {
      return NextResponse.json({ ok: false, message: 'Akun tidak ditemukan.' }, { status: 404 });
    }

    if (targetProfile.peran !== 'tutor') {
      return NextResponse.json(
        { ok: false, message: 'Hanya akun tutor yang dapat dikelola dari halaman ini.' },
        { status: 403 }
      );
    }

    if (password || aktif !== undefined) {
      const authUpdates: {
        password?: string;
        ban_duration?: string;
      } = {};
      if (password) authUpdates.password = password;
      if (aktif !== undefined) authUpdates.ban_duration = aktif ? 'none' : '876000h';

      const { error: authErr } = await supabaseAdmin.auth.admin.updateUserById(id, authUpdates);
      if (authErr) {
        return NextResponse.json(
          { ok: false, message: 'Gagal memperbarui kredensial akun di Supabase Auth.' },
          { status: 500 }
        );
      }
    }

    const profileUpdates: Record<string, unknown> = {};
    if (aktif !== undefined) profileUpdates.aktif = aktif;
    if (nama) profileUpdates.nama = nama;

    if (Object.keys(profileUpdates).length > 0) {
      const { error: updateErr } = await supabaseAdmin
        .from('profiles')
        .update(profileUpdates)
        .eq('id', id);
      if (updateErr) {
        return NextResponse.json(
          { ok: false, message: 'Gagal memperbarui status akun.' },
          { status: 500 }
        );
      }
    }

    const { data: updatedProfile } = await supabaseAdmin
      .from('profiles')
      .select('id, nama, email, peran, aktif, created_at')
      .eq('id', id)
      .single();

    return NextResponse.json({ ok: true, account: updatedProfile });
  }

  const store = getPreviewStore();
  const target = store.users.find((u) => u.id === id);
  if (!target) {
    return NextResponse.json({ ok: false, message: 'Akun tidak ditemukan.' }, { status: 404 });
  }
  if (target.peran !== 'tutor') {
    return NextResponse.json(
      { ok: false, message: 'Hanya akun tutor yang dapat dikelola dari halaman ini.' },
      { status: 403 }
    );
  }

  if (aktif !== undefined) target.aktif = aktif;
  if (nama) target.nama = nama;
  if (password) {
    const { salt, hash } = hashPasswordScrypt(password);
    target.passwordSalt = salt;
    target.passwordHash = hash;
  }

  return NextResponse.json({
    ok: true,
    account: {
      id: target.id,
      nama: target.nama,
      email: target.email,
      peran: target.peran,
      aktif: target.aktif,
      created_at: target.created_at,
    },
  });
}
