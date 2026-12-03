import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getAllAdminNews } from '@/lib/data/admin-queries';
import { getPreviewStore } from '@/lib/preview/store';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';
import { newsFormSchema, slugifyText } from '@/lib/validation/admin';

export async function GET() {
  const auth = await requireStaff(['admin', 'tutor']);
  if (!auth.ok) return auth.response;

  const items = await getAllAdminNews();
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
  const tanggalTerbit = valid.status === 'terbit' ? nowIso : null;

  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: false, message: 'Klien basis data tidak siap.' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('news')
      .insert({
        judul: valid.judul,
        slug: valid.slug,
        ringkasan: valid.ringkasan,
        isi: valid.isi,
        gambar: valid.gambar || null,
        gambar_keterangan: valid.gambar_keterangan || null,
        status: valid.status,
        penulis_id: auth.staff.id,
        penulis_nama: auth.staff.nama,
        tanggal_terbit: tanggalTerbit,
      })
      .select(
        'id, judul, slug, ringkasan, isi, gambar, gambar_keterangan, status, penulis_nama, tanggal_terbit, updated_at'
      )
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          {
            ok: false,
            message: 'Slug berita sudah digunakan. Gunakan slug yang berbeda.',
            fieldErrors: { slug: 'Slug sudah dipakai oleh berita lain.' },
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { ok: false, message: 'Gagal menyimpan berita baru.' },
        { status: 500 }
      );
    }

    revalidatePath('/');
    revalidatePath('/berita');
    revalidatePath(`/berita/${valid.slug}`);
    return NextResponse.json({ ok: true, item: data }, { status: 201 });
  }

  const store = getPreviewStore();
  if (store.news.some((n) => n.slug === valid.slug)) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Slug berita sudah digunakan. Gunakan slug yang berbeda.',
        fieldErrors: { slug: 'Slug sudah dipakai oleh berita lain.' },
      },
      { status: 409 }
    );
  }

  const created = {
    id: `news-${crypto.randomUUID().slice(0, 8)}`,
    judul: valid.judul,
    slug: valid.slug,
    ringkasan: valid.ringkasan,
    isi: valid.isi,
    gambar: valid.gambar || null,
    gambar_keterangan: valid.gambar_keterangan || null,
    status: valid.status,
    penulis_nama: auth.staff.nama,
    tanggal_terbit: tanggalTerbit,
    updated_at: nowIso,
  };
  store.news.unshift(created);

  revalidatePath('/');
  revalidatePath('/berita');
  revalidatePath(`/berita/${valid.slug}`);
  return NextResponse.json({ ok: true, item: created }, { status: 201 });
}
