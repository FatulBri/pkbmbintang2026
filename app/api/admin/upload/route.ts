import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth/session';
import { getPreviewStore } from '@/lib/preview/store';
import { createServerSupabaseClient, isSupabaseSchemaReady } from '@/lib/supabase/server';

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB

function detectImageType(buf: Buffer): { mime: string; ext: string } | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  return null;
}

export async function POST(req: NextRequest) {
  const auth = await requireStaff(['admin', 'tutor']);
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Gagal membaca berkas unggahan.' },
      { status: 400 }
    );
  }

  const file = formData.get('file');
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { ok: false, message: 'Pilih berkas gambar terlebih dahulu.' },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { ok: false, message: 'Ukuran berkas gambar maksimal 3 MB.' },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detected = detectImageType(buffer);
  if (!detected) {
    return NextResponse.json(
      { ok: false, message: 'Format gambar harus JPG, PNG, atau WebP yang valid.' },
      { status: 400 }
    );
  }

  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${detected.ext}`;

  if (await isSupabaseSchemaReady()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { ok: false, message: 'Klien penyimpanan Supabase tidak tersedia.' },
        { status: 500 }
      );
    }

    const storagePath = `uploads/${fileName}`;
    const { error: uploadError } = await supabase.storage
      .from('media')
      .upload(storagePath, buffer, {
        contentType: detected.mime,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { ok: false, message: 'Gagal mengunggah gambar ke penyimpanan media.' },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage.from('media').getPublicUrl(storagePath);
    return NextResponse.json({ ok: true, url: publicUrlData.publicUrl }, { status: 201 });
  }

  const id = fileName;
  const mediaStore = getPreviewStore().mediaFiles;
  if (mediaStore.size >= 60) {
    const oldestKey = mediaStore.keys().next().value;
    if (oldestKey) mediaStore.delete(oldestKey);
  }
  mediaStore.set(id, {
    id,
    contentType: detected.mime,
    buffer: new Uint8Array(buffer),
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true, url: `/api/media/${id}` }, { status: 201 });
}
