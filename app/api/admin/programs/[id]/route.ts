import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getPreviewStore } from '@/lib/preview/store';
import { isValidRecordId } from '@/lib/security/rate-limit';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';
import { programFormSchema, slugifyText } from '@/lib/validation/admin';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidRecordId(id)) {
    return NextResponse.json({ ok: false, message: 'ID program tidak valid.' }, { status: 400 });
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
      : slugifyText(String(rawBody.nama ?? ''));

  const parsed = programFormSchema.safeParse({
    ...rawBody,
    slug: candidateSlug,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { ok: false, message: 'Periksa kembali data program.', fieldErrors },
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
      .from('programs')
      .select('slug')
      .eq('id', id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ ok: false, message: 'Program tidak ditemukan.' }, { status: 404 });
    }

    const { data, error } = await supabase
      .from('programs')
      .update(valid)
      .eq('id', id)
      .select('id, slug, nama, jenjang, deskripsi, kurikulum, akreditasi, aktif, urutan')
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          {
            ok: false,
            message: 'Slug program sudah digunakan.',
            fieldErrors: { slug: 'Slug sudah dipakai program lain.' },
          },
          { status: 409 }
        );
      }
      return NextResponse.json({ ok: false, message: 'Gagal memperbarui program.' }, { status: 500 });
    }

    revalidatePath('/');
    revalidatePath('/program');
    revalidatePath(`/program/${existing.slug}`);
    revalidatePath(`/program/${valid.slug}`);
    revalidatePath('/daftar');
    revalidatePath('/pendaftaran/informasi');
    return NextResponse.json({ ok: true, item: data });
  }

  const store = getPreviewStore();
  const idx = store.programs.findIndex((p) => p.id === id);
  if (idx === -1) {
    return NextResponse.json({ ok: false, message: 'Program tidak ditemukan.' }, { status: 404 });
  }

  if (store.programs.some((p) => p.slug === valid.slug && p.id !== id)) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Slug program sudah digunakan.',
        fieldErrors: { slug: 'Slug sudah dipakai program lain.' },
      },
      { status: 409 }
    );
  }

  const prev = store.programs[idx];
  const updated = {
    ...prev,
    ...valid,
  };
  store.programs[idx] = updated;

  revalidatePath('/');
  revalidatePath('/program');
  revalidatePath(`/program/${prev.slug}`);
  revalidatePath(`/program/${valid.slug}`);
  revalidatePath('/daftar');
  revalidatePath('/pendaftaran/informasi');
  return NextResponse.json({ ok: true, item: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidRecordId(id)) {
    return NextResponse.json({ ok: false, message: 'ID program tidak valid.' }, { status: 400 });
  }

  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: false, message: 'Klien basis data tidak siap.' }, { status: 500 });
    }

    const { data: existing } = await supabase
      .from('programs')
      .select('slug')
      .eq('id', id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ ok: false, message: 'Program tidak ditemukan.' }, { status: 404 });
    }

    const { error } = await supabase.from('programs').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ ok: false, message: 'Gagal menghapus program.' }, { status: 500 });
    }

    revalidatePath('/');
    revalidatePath('/program');
    revalidatePath(`/program/${existing.slug}`);
    revalidatePath('/daftar');
    revalidatePath('/pendaftaran/informasi');
    return NextResponse.json({ ok: true });
  }

  const store = getPreviewStore();
  const idx = store.programs.findIndex((p) => p.id === id);
  if (idx === -1) {
    return NextResponse.json({ ok: false, message: 'Program tidak ditemukan.' }, { status: 404 });
  }
  const [removed] = store.programs.splice(idx, 1);

  revalidatePath('/');
  revalidatePath('/program');
  revalidatePath(`/program/${removed.slug}`);
  revalidatePath('/daftar');
  revalidatePath('/pendaftaran/informasi');
  return NextResponse.json({ ok: true });
}
