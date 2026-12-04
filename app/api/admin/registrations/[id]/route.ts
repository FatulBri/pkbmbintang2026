import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getPreviewStore } from '@/lib/preview/store';
import { isValidRecordId } from '@/lib/security/rate-limit';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';
import { registrationUpdateSchema } from '@/lib/validation/admin';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidRecordId(id)) {
    return NextResponse.json(
      { ok: false, message: 'ID pendaftar tidak valid.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: 'Format data tidak valid.' }, { status: 400 });
  }

  const parsed = registrationUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: 'Status pendaftar tidak valid.' },
      { status: 400 }
    );
  }

  const valid = parsed.data;
  const catatan = valid.catatan_admin ? valid.catatan_admin.trim() : null;

  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: false, message: 'Klien basis data tidak siap.' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('registrations')
      .update({
        status: valid.status,
        catatan_admin: catatan,
      })
      .eq('id', id)
      .select(
        'id, nomor_referensi, nama_calon, tanggal_lahir, program_id, program, nama_wali, no_whatsapp, alamat, persetujuan_data, status, catatan_admin, created_at, updated_at'
      )
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { ok: false, message: 'Gagal memperbarui status pendaftar.' },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json({ ok: false, message: 'Pendaftar tidak ditemukan.' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, item: data });
  }

  const store = getPreviewStore();
  const idx = store.registrations.findIndex((r) => r.id === id);
  if (idx === -1) {
    return NextResponse.json({ ok: false, message: 'Pendaftar tidak ditemukan.' }, { status: 404 });
  }

  const updated = {
    ...store.registrations[idx],
    status: valid.status,
    catatan_admin: catatan,
    updated_at: new Date().toISOString(),
  };
  store.registrations[idx] = updated;
  return NextResponse.json({ ok: true, item: updated });
}
