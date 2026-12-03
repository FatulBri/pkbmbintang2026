import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getAdminKnowledgeEntries } from '@/lib/data/admin-queries';
import { getPreviewStore } from '@/lib/preview/store';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';
import { knowledgeFormSchema } from '@/lib/validation/admin';

export async function GET() {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const items = await getAdminKnowledgeEntries();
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
      .insert({
        kategori: valid.kategori,
        topik: valid.topik,
        isi: valid.isi,
        status: valid.status,
      })
      .select('id, kategori, topik, isi, status, created_at, updated_at')
      .single();

    if (error || !data) {
      return NextResponse.json(
        { ok: false, message: 'Gagal menyimpan entri pengetahuan baru.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, item: data }, { status: 201 });
  }

  const created = {
    id: `kb-${crypto.randomUUID().slice(0, 8)}`,
    kategori: valid.kategori,
    topik: valid.topik,
    isi: valid.isi,
    status: valid.status,
    created_at: nowIso,
    updated_at: nowIso,
  };
  getPreviewStore().knowledgeEntries.unshift(created);

  return NextResponse.json({ ok: true, item: created }, { status: 201 });
}
