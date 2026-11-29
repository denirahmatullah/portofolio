import { NextRequest, NextResponse } from 'next/server';
import { claimAdminCredentials, issueSessionToken } from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { username?: unknown; password?: unknown };
    const username = typeof body.username === 'string' ? body.username : 'admin';
    const password = typeof body.password === 'string' ? body.password : '';

    const result = await claimAdminCredentials(username, password);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || 'Gagal mengaktivasi akun admin.' },
        { status: 400 },
      );
    }

    const cleanUsername = username.trim() || 'admin';
    const token = issueSessionToken(cleanUsername);
    return NextResponse.json({ token, username: cleanUsername });
  } catch {
    return NextResponse.json(
      { error: 'Permintaan tidak valid.' },
      { status: 400 },
    );
  }
}
