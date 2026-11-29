import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { SITE_CONFIG, type SiteConfig } from './site-config';
import { mergeSiteConfig } from './portfolio-helpers';

const DATA_DIR = path.resolve(process.cwd(), 'data');

function resolveDataPath(filename: string): string {
  const safeName = path.basename(filename);
  const resolved = path.resolve(DATA_DIR, safeName);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  return resolved;
}

async function ensureDataDir(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
}

export async function readPersistedSiteConfig(): Promise<SiteConfig> {
  try {
    const filePath = resolveDataPath('site-config.json');
    const raw = await readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<SiteConfig>;
    return mergeSiteConfig(SITE_CONFIG, parsed);
  } catch {
    return SITE_CONFIG;
  }
}

export async function writePersistedSiteConfig(
  nextConfig: SiteConfig,
): Promise<SiteConfig> {
  await ensureDataDir();
  const filePath = resolveDataPath('site-config.json');
  const merged = mergeSiteConfig(SITE_CONFIG, nextConfig);
  await writeFile(filePath, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

export interface StoredPhotoMeta {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  updatedAt: number;
  sizeBytes: number;
}

export async function overwriteProfilePhoto(
  bytes: Uint8Array,
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp',
): Promise<{ photoUrl: string; meta: StoredPhotoMeta }> {
  await ensureDataDir();
  const binPath = resolveDataPath('profile-photo.bin');
  const metaPath = resolveDataPath('profile-photo.meta.json');
  const meta: StoredPhotoMeta = {
    mimeType,
    updatedAt: Date.now(),
    sizeBytes: bytes.byteLength,
  };

  // Directly overwrite the single fixed photo file so disk usage never grows
  await writeFile(binPath, bytes);
  await writeFile(metaPath, JSON.stringify(meta, null, 2), 'utf8');

  const current = await readPersistedSiteConfig();
  const photoUrl = `/api/photo?v=${meta.updatedAt}`;
  await writePersistedSiteConfig({ ...current, photoUrl });

  return { photoUrl, meta };
}

export async function readProfilePhoto(): Promise<{
  bytes: Buffer;
  meta: StoredPhotoMeta;
} | null> {
  try {
    const binPath = resolveDataPath('profile-photo.bin');
    const metaPath = resolveDataPath('profile-photo.meta.json');
    const [bytes, metaRaw] = await Promise.all([
      readFile(binPath),
      readFile(metaPath, 'utf8'),
    ]);
    const meta = JSON.parse(metaRaw) as StoredPhotoMeta;
    return { bytes, meta };
  } catch {
    return null;
  }
}
