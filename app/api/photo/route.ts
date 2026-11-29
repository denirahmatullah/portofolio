
import { NextRequest, NextResponse } from 'next/server';
import { readProfilePhoto } from '@/lib/server-storage';

export async function GET() {
  const stored = await readProfilePhoto();

  if (!stored) {
    return NextResponse.json(
      { error: 'Foto belum tersedia.' },
      { status: 404 },
    );
  }

  return new NextResponse(new Uint8Array(stored.bytes), {
    status: 200,
    headers: {
      'Content-Type': stored.meta.mimeType,
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function POST(_req: NextRequest) {
  return NextResponse.json(
    { error: 'Upload foto sementara dinonaktifkan. Penyimpanan R2 belum dikonfigurasi.' },
    { status: 501 },
  );
}
