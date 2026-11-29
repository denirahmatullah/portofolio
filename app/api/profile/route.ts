
import { NextRequest, NextResponse } from 'next/server';
import { verifySessionToken } from '@/lib/admin-auth';
import {
  readPersistedSiteConfig,
  writePersistedSiteConfig,
} from '@/lib/server-storage';
import { SITE_CONFIG, type SiteConfig } from '@/lib/site-config';
import {
  mergeSiteConfig,
  syncProfessionsFromSkills,
  validateSiteConfig,
} from '@/lib/portfolio-helpers';

export async function GET() {
  const config = await readPersistedSiteConfig();

  return NextResponse.json(config, {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function PUT(req: NextRequest) {
  const session = await verifySessionToken(
    req.headers.get('authorization'),
  );

  if (!session) {
    return NextResponse.json(
      { error: 'Akses ditolak. Silakan login kembali.' },
      { status: 401 },
    );
  }

  try {
    const patch = (await req.json()) as Partial<SiteConfig>;
    const current = await readPersistedSiteConfig();
    const candidate = mergeSiteConfig(current, patch);

    candidate.daftarProfesi = syncProfessionsFromSkills(
      candidate.keahlian,
    );

    candidate.photoUrl = current.photoUrl;

    const errors = validateSiteConfig(candidate);

    if (errors.length > 0) {
      return NextResponse.json(
        { error: errors[0], errors },
        { status: 400 },
      );
    }

    const saved = await writePersistedSiteConfig(candidate);

    return NextResponse.json(saved);
  } catch (error) {
    console.error('Profile save error:', error);

    return NextResponse.json(
      { error: 'Gagal menyimpan konfigurasi profil.' },
      { status: 400 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const session = await verifySessionToken(
    req.headers.get('authorization'),
  );

  if (!session) {
    return NextResponse.json(
      { error: 'Akses ditolak. Silakan login kembali.' },
      { status: 401 },
    );
  }

  try {
    const current = await readPersistedSiteConfig();

    const reset = await writePersistedSiteConfig({
      ...SITE_CONFIG,
      photoUrl: current.photoUrl,
    });

    return NextResponse.json(reset);
  } catch (error) {
    console.error('Profile reset error:', error);

    return NextResponse.json(
      { error: 'Gagal mengatur ulang profil.' },
      { status: 500 },
    );
  }
}
