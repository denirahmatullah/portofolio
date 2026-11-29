import crypto from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const CREDENTIAL_FILE = path.resolve(DATA_DIR, 'admin-credential.json');

if (!CREDENTIAL_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid credential storage path');
}

interface StoredCredential {
  username: string;
  saltHex: string;
  hashHex: string;
  claimedAt: number;
}

declare global {
  var __portfolioSessionSecret: string | undefined;
}

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()) {
    return process.env.SESSION_SECRET.trim();
  }
  if (!globalThis.__portfolioSessionSecret) {
    globalThis.__portfolioSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalThis.__portfolioSessionSecret;
}

function getEnvAdminCredentials(): { username: string; password: string | null } {
  const username = (process.env.ADMIN_USERNAME || 'admin').trim() || 'admin';
  const password = process.env.ADMIN_PASSWORD?.trim() || null;
  return { username, password };
}

async function readClaimedCredential(): Promise<StoredCredential | null> {
  try {
    const raw = await readFile(CREDENTIAL_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoredCredential;
    if (
      parsed &&
      typeof parsed.username === 'string' &&
      typeof parsed.saltHex === 'string' &&
      typeof parsed.hashHex === 'string'
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAuthStatus(): Promise<{
  configured: boolean;
  usernameHint: string;
}> {
  const envCreds = getEnvAdminCredentials();
  if (envCreds.password) {
    return { configured: true, usernameHint: envCreds.username };
  }
  const claimed = await readClaimedCredential();
  if (claimed) {
    return { configured: true, usernameHint: claimed.username };
  }
  return { configured: false, usernameHint: envCreds.username };
}

export async function claimAdminCredentials(
  usernameInput: string,
  passwordInput: string,
): Promise<{ ok: boolean; error?: string }> {
  const envCreds = getEnvAdminCredentials();
  if (envCreds.password) {
    return { ok: false, error: 'Kredensial admin sudah dikonfigurasi melalui server.' };
  }

  const existing = await readClaimedCredential();
  if (existing) {
    return { ok: false, error: 'Akun admin sudah diaktivasi sebelumnya.' };
  }

  const username = usernameInput.trim();
  const password = passwordInput;
  if (username.length < 3) {
    return { ok: false, error: 'Username minimal 3 karakter.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
  }

  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, 64);
  const payload: StoredCredential = {
    username,
    saltHex: salt.toString('hex'),
    hashHex: derived.toString('hex'),
    claimedAt: Date.now(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  try {
    await writeFile(CREDENTIAL_FILE, JSON.stringify(payload, null, 2), {
      encoding: 'utf8',
      flag: 'wx',
    });
  } catch {
    return { ok: false, error: 'Akun admin sudah diaktivasi sebelumnya.' };
  }

  return { ok: true };
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function verifyAdminCredentials(
  usernameInput: string,
  passwordInput: string,
): Promise<boolean> {
  const username = usernameInput.trim();
  const envCreds = getEnvAdminCredentials();

  // Configured process.env password always takes precedence
  if (envCreds.password) {
    return (
      timingSafeStringMatch(username, envCreds.username) &&
      timingSafeStringMatch(passwordInput, envCreds.password)
    );
  }

  const stored = await readClaimedCredential();
  if (!stored) {
    return false;
  }

  if (!timingSafeStringMatch(username, stored.username)) {
    return false;
  }

  const salt = Buffer.from(stored.saltHex, 'hex');
  const expectedHash = Buffer.from(stored.hashHex, 'hex');
  const actualHash = crypto.scryptSync(passwordInput, salt, 64);

  if (actualHash.length !== expectedHash.length) {
    return false;
  }
  return crypto.timingSafeEqual(actualHash, expectedHash);
}

export function issueSessionToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      exp: Date.now() + 2 * 60 * 60 * 1000,
    }),
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(
  authHeader: string | null,
): { username: string } | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    ) as { sub?: string; exp?: number };
    if (!parsed.sub || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return { username: parsed.sub };
  } catch {
    return null;
  }
}
