import { NextRequest, NextResponse } from 'next/server';
import { verifySessionToken } from '@/lib/admin-auth';
import {
  overwriteProfilePhoto,
  readProfilePhoto,
} from '@/lib/server-storage';
import { detectImageMimeFromMagicBytes } from '@/lib/portfolio-helpers';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB

export async function GET() {
  const stored = await readProfilePhoto();
  if (!stored) {
    return NextResponse.json({ error: 'Foto belum diunggah.' }, { status: 404 });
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

export async function POST(req: NextRequest) {
  const session = verifySessionToken(req.headers.get('authorization'));
  if (!session) {
    return NextResponse.json(
      { error: 'Akses ditolak. Silakan login terlebih dahulu.' },
      { status: 401 },
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get('photo');
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Pilih file foto terlebih dahulu.' },
        { status: 400 },
      );
    }

    if (file.size === 0 || file.size > MAX_PHOTO_BYTES) {
      return NextResponse.json(
        { error: 'Ukuran foto maksimal 5 MB.' },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const detectedMime = detectImageMimeFromMagicBytes(bytes);

    if (!detectedMime) {
      return NextResponse.json(
        { error: 'Format file harus JPG, PNG, atau WebP yang valid.' },
        { status: 400 },
      );
    }

    const result = await overwriteProfilePhoto(bytes, detectedMime);
    return NextResponse.json({
      photoUrl: result.photoUrl,
      updatedAt: result.meta.updatedAt,
      sizeBytes: result.meta.sizeBytes,
      mimeType: result.meta.mimeType,
    });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memproses unggahan foto.' },
      { status: 500 },
    );
  }
}
