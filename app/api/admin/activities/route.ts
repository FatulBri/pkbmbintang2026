import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getAllAdminActivities } from '@/lib/data/admin-queries';
import { getPreviewStore } from '@/lib/preview/store';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';
import { activityFormSchema, slugifyText } from '@/lib/validation/admin';

export async function GET() {
  const auth = await requireStaff(['admin', 'tutor']);
  if (!auth.ok) return auth.response;

  const items = await getAllAdminActivities();
  return NextResponse.json({ ok: true, items });
}

export async function POST(req: NextRequest) {
  const auth = await requireStaff(['admin', 'tutor']);
  if (!auth.ok) return auth.response;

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

    const { data, error } = await supabase
      .from('activities')
      .insert({
        judul: valid.judul,
        slug: valid.slug,
        tanggal: valid.tanggal,
        lokasi: valid.lokasi,
        deskripsi: valid.deskripsi,
        foto: valid.foto || null,
        foto_keterangan: valid.foto_keterangan || null,
        penulis_id: auth.staff.id,
      })
      .select('id, judul, slug, tanggal, lokasi, deskripsi, foto, foto_keterangan')
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          {
            ok: false,
            message: 'Slug kegiatan sudah digunakan. Gunakan slug yang berbeda.',
            fieldErrors: { slug: 'Slug sudah dipakai oleh kegiatan lain.' },
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { ok: false, message: 'Gagal menyimpan kegiatan baru.' },
        { status: 500 }
      );
    }

    revalidatePath('/');
    revalidatePath('/kegiatan');
    revalidatePath(`/kegiatan/${valid.slug}`);
    return NextResponse.json({ ok: true, item: data }, { status: 201 });
  }

  const store = getPreviewStore();
  if (store.activities.some((a) => a.slug === valid.slug)) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Slug kegiatan sudah digunakan. Gunakan slug yang berbeda.',
        fieldErrors: { slug: 'Slug sudah dipakai oleh kegiatan lain.' },
      },
      { status: 409 }
    );
  }

  const created = {
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    judul: valid.judul,
    slug: valid.slug,
    tanggal: valid.tanggal,
    lokasi: valid.lokasi,
    deskripsi: valid.deskripsi,
    foto: valid.foto || null,
    foto_keterangan: valid.foto_keterangan || null,
  };
  store.activities.unshift(created);

  revalidatePath('/');
  revalidatePath('/kegiatan');
  revalidatePath(`/kegiatan/${valid.slug}`);
  return NextResponse.json({ ok: true, item: created }, { status: 201 });
}
