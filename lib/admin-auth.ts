
import { getCloudflareContext } from '@opennextjs/cloudflare';

interface StoredCredential {
  username: string;
  saltHex: string;
  hashHex: string;
  claimedAt: number;
}

const CREDENTIAL_KEY = 'admin-credential';
const ITERATIONS = 310000;

function getKV(): KVNamespace {
  const { env } = getCloudflareContext();
  return (env as typeof env & { PORTFOLIO_KV: KVNamespace }).PORTFOLIO_KV;
}

function getEnvAdminCredentials() {
  const username = (process.env.ADMIN_USERNAME || 'admin').trim() || 'admin';
  const password = process.env.ADMIN_PASSWORD?.trim() || null;
  return { username, password };
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64Url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);

  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}

function fromHex(value: string): Uint8Array {
  if (!/^(?:[0-9a-f]{2})+$/i.test(value)) {
    throw new Error('Format hash tidak valid.');
  }

  return Uint8Array.from(
    value.match(/.{2}/g) || [],
    (byte) => parseInt(byte, 16),
  );
}

function asArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return Uint8Array.from(bytes).buffer as ArrayBuffer;
}

function safeMatch(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const left = encoder.encode(a);
  const right = encoder.encode(b);

  let difference = left.length ^ right.length;
  const length = Math.max(left.length, right.length);

  for (let i = 0; i < length; i++) {
    difference |= (left[i] || 0) ^ (right[i] || 0);
  }

  return difference === 0;
}

async function derivePassword(
  password: string,
  salt: Uint8Array,
): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: asArrayBuffer(salt),
      iterations: ITERATIONS,
    },
    key,
    256,
  );

  return new Uint8Array(bits);
}

async function readClaimedCredential(): Promise<StoredCredential | null> {
  try {
    return await getKV().get<StoredCredential>(CREDENTIAL_KEY, 'json');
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
    return {
      configured: true,
      usernameHint: envCreds.username,
    };
  }

  const claimed = await readClaimedCredential();

  if (claimed) {
    return {
      configured: true,
      usernameHint: claimed.username,
    };
  }

  return {
    configured: false,
    usernameHint: envCreds.username,
  };
}

export async function claimAdminCredentials(
  usernameInput: string,
  passwordInput: string,
): Promise<{ ok: boolean; error?: string }> {
  const envCreds = getEnvAdminCredentials();

  if (envCreds.password) {
    return {
      ok: false,
      error: 'Kredensial admin sudah dikonfigurasi melalui server.',
    };
  }

  const existing = await readClaimedCredential();

  if (existing) {
    return {
      ok: false,
      error: 'Akun admin sudah diaktivasi sebelumnya.',
    };
  }

  const username = usernameInput.trim();

  if (username.length < 3) {
    return {
      ok: false,
      error: 'Username minimal 3 karakter.',
    };
  }

  if (passwordInput.length < 6) {
    return {
      ok: false,
      error: 'Kata sandi minimal 6 karakter.',
    };
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derivePassword(passwordInput, salt);

  const credential: StoredCredential = {
    username,
    saltHex: toHex(salt),
    hashHex: toHex(hash),
    claimedAt: Date.now(),
  };

  await getKV().put(CREDENTIAL_KEY, JSON.stringify(credential));

  return { ok: true };
}

export async function verifyAdminCredentials(
  usernameInput: string,
  passwordInput: string,
): Promise<boolean> {
  const username = usernameInput.trim();
  const envCreds = getEnvAdminCredentials();

  if (envCreds.password) {
    return (
      safeMatch(username, envCreds.username) &&
      safeMatch(passwordInput, envCreds.password)
    );
  }

  const stored = await readClaimedCredential();

  if (!stored || !safeMatch(username, stored.username)) {
    return false;
  }

  try {
    const salt = fromHex(stored.saltHex);
    const expectedHash = fromHex(stored.hashHex);
    const actualHash = await derivePassword(passwordInput, salt);

    return safeMatch(toHex(actualHash), toHex(expectedHash));
  } catch {
    return false;
  }
}

async function getSessionKey(): Promise<CryptoKey> {
  const secret = process.env.SESSION_SECRET?.trim();

  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET belum diatur atau terlalu pendek.');
  }

  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    {
      name: 'HMAC',
      hash: 'SHA-256',
    },
    false,
    ['sign', 'verify'],
  );
}

export async function issueSessionToken(
  username: string,
): Promise<string> {
  const payload = toBase64Url(
    new TextEncoder().encode(
      JSON.stringify({
        sub: username,
        exp: Date.now() + 2 * 60 * 60 * 1000,
      }),
    ),
  );

  const key = await getSessionKey();

  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(payload),
  );

  return `${payload}.${toBase64Url(new Uint8Array(signature))}`;
}

export async function verifySessionToken(
  authHeader: string | null,
): Promise<{ username: string } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');

  if (parts.length !== 2) {
    return null;
  }

  try {
    const [payload, signature] = parts;
    const key = await getSessionKey();

    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      asArrayBuffer(fromBase64Url(signature)),
      new TextEncoder().encode(payload),
    );

    if (!valid) {
      return null;
    }

    const parsed = JSON.parse(
      new TextDecoder().decode(fromBase64Url(payload)),
    ) as { sub?: string; exp?: number };

    if (!parsed.sub || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }

    return { username: parsed.sub };
  } catch {
    return null;
  }
}
