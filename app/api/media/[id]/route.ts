import { NextRequest, NextResponse } from 'next/server';
import { getPreviewStore } from '@/lib/preview/store';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || !/^[a-zA-Z0-9._-]+$/.test(id)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const file = getPreviewStore().mediaFiles.get(id);
  if (!file) {
    return new NextResponse('Not found', { status: 404 });
  }

  return new NextResponse(Buffer.from(file.buffer), {
    status: 200,
    headers: {
      'Content-Type': file.contentType,
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
