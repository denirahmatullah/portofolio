import { NextRequest, NextResponse } from 'next/server';
import { getAuthStatus, verifySessionToken } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const status = await getAuthStatus();
  const session = verifySessionToken(req.headers.get('authorization'));
  return NextResponse.json({
    configured: status.configured,
    usernameHint: status.usernameHint,
    authenticated: Boolean(session),
    username: session?.username || null,
  });
}
