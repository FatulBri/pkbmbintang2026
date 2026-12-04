import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getPreviewStore } from '@/lib/preview/store';
import { isValidRecordId } from '@/lib/security/rate-limit';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';
import { knowledgeFormSchema } from '@/lib/validation/admin';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidRecordId(id)) {
    return NextResponse.json({ ok: false, message: 'ID entri pengetahuan tidak valid.' }, { status: 400 });
  }

  let rawBody: Record<string, unknown>;
  try {
    rawBody = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: 'Format data tidak valid.' }, { status: 400 });
  }

  const parsed = knowledgeFormSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || 'Periksa kembali data entri pengetahuan.',
        fieldErrors,
      },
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

    const { data, error } = await supabase
      .from('knowledge_entries')
      .update({
        kategori: valid.kategori,
        topik: valid.topik,
        isi: valid.isi,
        status: valid.status,
      })
      .eq('id', id)
      .select('id, kategori, topik, isi, status, created_at, updated_at')
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { ok: false, message: 'Gagal memperbarui entri pengetahuan.' },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { ok: false, message: 'Entri pengetahuan tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, item: data });
  }

  const store = getPreviewStore();
  const idx = store.knowledgeEntries.findIndex((entry) => entry.id === id);
  if (idx === -1) {
    return NextResponse.json(
      { ok: false, message: 'Entri pengetahuan tidak ditemukan.' },
      { status: 404 }
    );
  }

  const updated = {
    ...store.knowledgeEntries[idx],
    kategori: valid.kategori,
    topik: valid.topik,
    isi: valid.isi,
    status: valid.status,
    updated_at: nowIso,
  };
  store.knowledgeEntries[idx] = updated;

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
    return NextResponse.json({ ok: false, message: 'ID entri pengetahuan tidak valid.' }, { status: 400 });
  }

  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: false, message: 'Klien basis data tidak siap.' }, { status: 500 });
    }

    const { error } = await supabase.from('knowledge_entries').delete().eq('id', id);
    if (error) {
      return NextResponse.json(
        { ok: false, message: 'Gagal menghapus entri pengetahuan.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  }

  const store = getPreviewStore();
  const idx = store.knowledgeEntries.findIndex((entry) => entry.id === id);
  if (idx === -1) {
    return NextResponse.json(
      { ok: false, message: 'Entri pengetahuan tidak ditemukan.' },
      { status: 404 }
    );
  }
  store.knowledgeEntries.splice(idx, 1);

  return NextResponse.json({ ok: true });
}
