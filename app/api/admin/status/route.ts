
import { NextRequest, NextResponse } from 'next/server';
import {
  getAuthStatus,
  verifySessionToken,
} from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  try {
    const status = await getAuthStatus();
    const session = await verifySessionToken(
      req.headers.get('authorization'),
    );

    return NextResponse.json({
      configured: status.configured,
      usernameHint: status.usernameHint,
      authenticated: Boolean(session),
      username: session?.username || null,
    });
  } catch (error) {
    console.error('Admin status error:', error);

    return NextResponse.json(
      { error: 'Gagal memeriksa status admin.' },
      { status: 500 },
    );
  }
}
