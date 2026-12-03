import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getAllAdminPrograms } from '@/lib/data/admin-queries';
import { getPreviewStore } from '@/lib/preview/store';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';
import { programFormSchema, slugifyText } from '@/lib/validation/admin';

export async function GET() {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const items = await getAllAdminPrograms();
  return NextResponse.json({ ok: true, items });
}

export async function POST(req: NextRequest) {
  const auth = await requireStaff(['admin']);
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

    const { data, error } = await supabase
      .from('programs')
      .insert(valid)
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
      return NextResponse.json({ ok: false, message: 'Gagal menambah program.' }, { status: 500 });
    }

    revalidatePath('/');
    revalidatePath('/program');
    revalidatePath(`/program/${valid.slug}`);
    revalidatePath('/daftar');
    revalidatePath('/pendaftaran/informasi');
    return NextResponse.json({ ok: true, item: data }, { status: 201 });
  }

  const store = getPreviewStore();
  if (store.programs.some((p) => p.slug === valid.slug)) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Slug program sudah digunakan.',
        fieldErrors: { slug: 'Slug sudah dipakai program lain.' },
      },
      { status: 409 }
    );
  }

  const created = {
    id: `prog-${crypto.randomUUID().slice(0, 8)}`,
    ...valid,
  };
  store.programs.push(created);

  revalidatePath('/');
  revalidatePath('/program');
  revalidatePath(`/program/${valid.slug}`);
  revalidatePath('/daftar');
  revalidatePath('/pendaftaran/informasi');
  return NextResponse.json({ ok: true, item: created }, { status: 201 });
}
