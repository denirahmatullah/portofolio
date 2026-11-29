
import { NextRequest, NextResponse } from 'next/server';
import {
  getAuthStatus,
  issueSessionToken,
  verifyAdminCredentials,
} from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  try {
    const status = await getAuthStatus();

    if (!status.configured) {
      return NextResponse.json(
        {
          error: 'Akun admin belum diaktivasi. Silakan buat kata sandi admin terlebih dahulu.',
        },
        { status: 409 },
      );
    }

    const body = (await req.json()) as {
      username?: unknown;
      password?: unknown;
    };

    const username =
      typeof body.username === 'string' ? body.username : '';

    const password =
      typeof body.password === 'string' ? body.password : '';

    if (!username.trim() || !password) {
      return NextResponse.json(
        { error: 'Username dan kata sandi wajib diisi.' },
        { status: 400 },
      );
    }

    const valid = await verifyAdminCredentials(username, password);

    if (!valid) {
      return NextResponse.json(
        { error: 'Username atau kata sandi salah.' },
        { status: 401 },
      );
    }

    const cleanUsername = username.trim();
    const token = await issueSessionToken(cleanUsername);

    return NextResponse.json({
      token,
      username: cleanUsername,
    });
  } catch (error) {
    console.error('Admin login error:', error);

    return NextResponse.json(
      { error: 'Permintaan login tidak valid atau konfigurasi server belum lengkap.' },
      { status: 500 },
    );
  }
}
