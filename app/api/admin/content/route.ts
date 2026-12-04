import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getAllAdminSiteContent } from '@/lib/data/admin-queries';
import { syncSiteContentToKnowledge } from '@/lib/data/knowledge-sync';
import { getPreviewStore } from '@/lib/preview/store';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';
import {
  berandaContentSchema,
  infoPendaftaranContentSchema,
  kontakContentSchema,
  profilContentSchema,
} from '@/lib/validation/admin';

const CONTENT_TITLES: Record<string, string> = {
  beranda: 'Konten Beranda PKBM Bintang',
  profil: 'Profil PKBM Bintang',
  info_pendaftaran: 'Informasi Pendaftaran Peserta Didik Baru',
  kontak: 'Kontak dan Lokasi PKBM Bintang',
};

export async function GET() {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  const content = await getAllAdminSiteContent();
  return NextResponse.json({ ok: true, content });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireStaff(['admin']);
  if (!auth.ok) return auth.response;

  let rawBody: { kunci?: string; isi?: unknown };
  try {
    rawBody = (await req.json()) as { kunci?: string; isi?: unknown };
  } catch {
    return NextResponse.json({ ok: false, message: 'Format data tidak valid.' }, { status: 400 });
  }

  const kunci = rawBody.kunci;
  if (
    kunci !== 'beranda' &&
    kunci !== 'profil' &&
    kunci !== 'info_pendaftaran' &&
    kunci !== 'kontak'
  ) {
    return NextResponse.json(
      { ok: false, message: 'Bagian konten tidak dikenali.' },
      { status: 400 }
    );
  }

  let validatedIsi: unknown;
  let parseResult;
  if (kunci === 'beranda') {
    parseResult = berandaContentSchema.safeParse(rawBody.isi);
  } else if (kunci === 'profil') {
    parseResult = profilContentSchema.safeParse(rawBody.isi);
  } else if (kunci === 'info_pendaftaran') {
    parseResult = infoPendaftaranContentSchema.safeParse(rawBody.isi);
  } else {
    parseResult = kontakContentSchema.safeParse(rawBody.isi);
  }

  if (!parseResult.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parseResult.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      {
        ok: false,
        message: parseResult.error.issues[0]?.message || 'Periksa kembali isi konten.',
        fieldErrors,
      },
      { status: 400 }
    );
  }

  validatedIsi = parseResult.data;

  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: false, message: 'Klien basis data tidak siap.' }, { status: 500 });
    }

    const { error } = await supabase.from('site_content').upsert(
      {
        kunci,
        judul: CONTENT_TITLES[kunci],
        isi: validatedIsi,
        updated_by: auth.staff.id,
      },
      { onConflict: 'kunci' }
    );

    if (error) {
      return NextResponse.json(
        { ok: false, message: 'Gagal menyimpan perubahan konten situs.' },
        { status: 500 }
      );
    }
  } else {
    const store = getPreviewStore();
    if (kunci === 'beranda') {
      store.siteContent.beranda = validatedIsi as typeof store.siteContent.beranda;
    } else if (kunci === 'profil') {
      store.siteContent.profil = validatedIsi as typeof store.siteContent.profil;
    } else if (kunci === 'info_pendaftaran') {
      store.siteContent.info_pendaftaran =
        validatedIsi as typeof store.siteContent.info_pendaftaran;
    } else {
      store.siteContent.kontak = validatedIsi as typeof store.siteContent.kontak;
    }
  }

  if (kunci === 'profil' || kunci === 'info_pendaftaran' || kunci === 'kontak') {
    await syncSiteContentToKnowledge([kunci]);
  }

  revalidatePath('/');
  revalidatePath('/profil');
  revalidatePath('/pendaftaran/informasi');
  revalidatePath('/kontak');
  revalidatePath('/daftar');
  return NextResponse.json({ ok: true, kunci, isi: validatedIsi });
}
