import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getPreviewStore } from '@/lib/preview/store';
import { isValidRecordId } from '@/lib/security/rate-limit';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';
import { newsFormSchema, slugifyText } from '@/lib/validation/admin';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaff(['admin', 'tutor']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidRecordId(id)) {
    return NextResponse.json({ ok: false, message: 'ID berita tidak valid.' }, { status: 400 });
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

  const parsed = newsFormSchema.safeParse({
    ...rawBody,
    slug: candidateSlug,
    gambar: rawBody.gambar ? String(rawBody.gambar).trim() : null,
    gambar_keterangan: rawBody.gambar_keterangan
      ? String(rawBody.gambar_keterangan).trim()
      : null,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { ok: false, message: 'Periksa kembali data berita.', fieldErrors },
      { status: 400 }
    );
  }

  const valid = parsed.data;
  const nowIso = new Date().toISOString();

  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: false, message: 'Klien basis data tidak siap.' }, { status: 500 });
    }

    const { data: existing } = await supabase
      .from('news')
      .select('slug, tanggal_terbit')
      .eq('id', id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ ok: false, message: 'Berita tidak ditemukan.' }, { status: 404 });
    }

    const tanggalTerbit =
      valid.status === 'terbit' ? existing.tanggal_terbit ?? nowIso : null;

    const { data, error } = await supabase
      .from('news')
      .update({
        judul: valid.judul,
        slug: valid.slug,
        ringkasan: valid.ringkasan,
        isi: valid.isi,
        gambar: valid.gambar || null,
        gambar_keterangan: valid.gambar_keterangan || null,
        status: valid.status,
        tanggal_terbit: tanggalTerbit,
      })
      .eq('id', id)
      .select(
        'id, judul, slug, ringkasan, isi, gambar, gambar_keterangan, status, penulis_nama, tanggal_terbit, updated_at'
      )
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          {
            ok: false,
            message: 'Slug berita sudah digunakan. Gunakan slug lain.',
            fieldErrors: { slug: 'Slug sudah dipakai oleh berita lain.' },
          },
          { status: 409 }
        );
      }
      return NextResponse.json({ ok: false, message: 'Gagal memperbarui berita.' }, { status: 500 });
    }

    revalidatePath('/');
    revalidatePath('/berita');
    revalidatePath(`/berita/${existing.slug}`);
    revalidatePath(`/berita/${valid.slug}`);
    return NextResponse.json({ ok: true, item: data });
  }

  const store = getPreviewStore();
  const idx = store.news.findIndex((n) => n.id === id);
  if (idx === -1) {
    return NextResponse.json({ ok: false, message: 'Berita tidak ditemukan.' }, { status: 404 });
  }

  if (store.news.some((n) => n.slug === valid.slug && n.id !== id)) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Slug berita sudah digunakan. Gunakan slug lain.',
        fieldErrors: { slug: 'Slug sudah dipakai oleh berita lain.' },
      },
      { status: 409 }
    );
  }

  const prev = store.news[idx];
  const updated = {
    ...prev,
    judul: valid.judul,
    slug: valid.slug,
    ringkasan: valid.ringkasan,
    isi: valid.isi,
    gambar: valid.gambar || null,
    gambar_keterangan: valid.gambar_keterangan || null,
    status: valid.status,
    tanggal_terbit: valid.status === 'terbit' ? prev.tanggal_terbit ?? nowIso : null,
    updated_at: nowIso,
  };
  store.news[idx] = updated;

  revalidatePath('/');
  revalidatePath('/berita');
  revalidatePath(`/berita/${prev.slug}`);
  revalidatePath(`/berita/${valid.slug}`);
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
    return NextResponse.json({ ok: false, message: 'ID berita tidak valid.' }, { status: 400 });
  }

  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: false, message: 'Klien basis data tidak siap.' }, { status: 500 });
    }

    const { data: existing } = await supabase.from('news').select('slug').eq('id', id).maybeSingle();
    if (!existing) {
      return NextResponse.json({ ok: false, message: 'Berita tidak ditemukan.' }, { status: 404 });
    }

    const { error } = await supabase.from('news').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ ok: false, message: 'Gagal menghapus berita.' }, { status: 500 });
    }

    revalidatePath('/');
    revalidatePath('/berita');
    revalidatePath(`/berita/${existing.slug}`);
    return NextResponse.json({ ok: true });
  }

  const store = getPreviewStore();
  const idx = store.news.findIndex((n) => n.id === id);
  if (idx === -1) {
    return NextResponse.json({ ok: false, message: 'Berita tidak ditemukan.' }, { status: 404 });
  }
  const [removed] = store.news.splice(idx, 1);

  revalidatePath('/');
  revalidatePath('/berita');
  revalidatePath(`/berita/${removed.slug}`);
  return NextResponse.json({ ok: true });
}
