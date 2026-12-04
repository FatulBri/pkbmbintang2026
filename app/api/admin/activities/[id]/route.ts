import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getPreviewStore } from '@/lib/preview/store';
import { isValidRecordId } from '@/lib/security/rate-limit';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';
import { activityFormSchema, slugifyText } from '@/lib/validation/admin';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaff(['admin', 'tutor']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidRecordId(id)) {
    return NextResponse.json({ ok: false, message: 'ID kegiatan tidak valid.' }, { status: 400 });
  }
  let rawBody: Record<string, unknown>;
  try {
    rawBody = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: 'Format data tidak valid.' }, { status: 400 });
  }

  const candidateSlug =
    typeof rawBody.slug === 'string' && rawBody.slug.trim().length > 0
      ? slugifyText(rawBody.slug)
      : slugifyText(String(rawBody.judul ?? ''));

  const parsed = activityFormSchema.safeParse({
    ...rawBody,
    slug: candidateSlug,
    foto: rawBody.foto ? String(rawBody.foto).trim() : null,
    foto_keterangan: rawBody.foto_keterangan ? String(rawBody.foto_keterangan).trim() : null,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { ok: false, message: 'Periksa kembali data kegiatan.', fieldErrors },
      { status: 400 }
    );
  }

  const valid = parsed.data;

  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: false, message: 'Klien basis data tidak siap.' }, { status: 500 });
    }

    const { data: existing } = await supabase
      .from('activities')
      .select('slug')
      .eq('id', id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ ok: false, message: 'Kegiatan tidak ditemukan.' }, { status: 404 });
    }

    const { data, error } = await supabase
      .from('activities')
      .update({
        judul: valid.judul,
        slug: valid.slug,
        tanggal: valid.tanggal,
        lokasi: valid.lokasi,
        deskripsi: valid.deskripsi,
        foto: valid.foto || null,
        foto_keterangan: valid.foto_keterangan || null,
      })
      .eq('id', id)
      .select('id, judul, slug, tanggal, lokasi, deskripsi, foto, foto_keterangan')
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          {
            ok: false,
            message: 'Slug kegiatan sudah digunakan. Gunakan slug lain.',
            fieldErrors: { slug: 'Slug sudah dipakai oleh kegiatan lain.' },
          },
          { status: 409 }
        );
      }
      return NextResponse.json({ ok: false, message: 'Gagal memperbarui kegiatan.' }, { status: 500 });
    }

    revalidatePath('/');
    revalidatePath('/kegiatan');
    revalidatePath(`/kegiatan/${existing.slug}`);
    revalidatePath(`/kegiatan/${valid.slug}`);
    return NextResponse.json({ ok: true, item: data });
  }

  const store = getPreviewStore();
  const idx = store.activities.findIndex((a) => a.id === id);
  if (idx === -1) {
    return NextResponse.json({ ok: false, message: 'Kegiatan tidak ditemukan.' }, { status: 404 });
  }

  if (store.activities.some((a) => a.slug === valid.slug && a.id !== id)) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Slug kegiatan sudah digunakan. Gunakan slug lain.',
        fieldErrors: { slug: 'Slug sudah dipakai oleh kegiatan lain.' },
      },
      { status: 409 }
    );
  }

  const prev = store.activities[idx];
  const updated = {
    ...prev,
    judul: valid.judul,
    slug: valid.slug,
    tanggal: valid.tanggal,
    lokasi: valid.lokasi,
    deskripsi: valid.deskripsi,
    foto: valid.foto || null,
    foto_keterangan: valid.foto_keterangan || null,
  };
  store.activities[idx] = updated;

  revalidatePath('/');
  revalidatePath('/kegiatan');
  revalidatePath(`/kegiatan/${prev.slug}`);
  revalidatePath(`/kegiatan/${valid.slug}`);
  return NextResponse.json({ ok: true, item: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaff(['admin', 'tutor']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidRecordId(id)) {
    return NextResponse.json({ ok: false, message: 'ID kegiatan tidak valid.' }, { status: 400 });
  }

  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: false, message: 'Klien basis data tidak siap.' }, { status: 500 });
    }

    const { data: existing } = await supabase
      .from('activities')
      .select('slug')
      .eq('id', id)
      .maybeSingle();
    if (!existing) {
      return NextResponse.json({ ok: false, message: 'Kegiatan tidak ditemukan.' }, { status: 404 });
    }

    const { error } = await supabase.from('activities').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ ok: false, message: 'Gagal menghapus kegiatan.' }, { status: 500 });
    }

    revalidatePath('/');
    revalidatePath('/kegiatan');
    revalidatePath(`/kegiatan/${existing.slug}`);
    return NextResponse.json({ ok: true });
  }

  const store = getPreviewStore();
  const idx = store.activities.findIndex((a) => a.id === id);
  if (idx === -1) {
    return NextResponse.json({ ok: false, message: 'Kegiatan tidak ditemukan.' }, { status: 404 });
  }
  const [removed] = store.activities.splice(idx, 1);

  revalidatePath('/');
  revalidatePath('/kegiatan');
  revalidatePath(`/kegiatan/${removed.slug}`);
  return NextResponse.json({ ok: true });
}
