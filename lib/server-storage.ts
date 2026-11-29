
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { SITE_CONFIG, type SiteConfig } from './site-config';
import { mergeSiteConfig } from './portfolio-helpers';

const PROFILE_KEY = 'site-config';

function getKV() {
  const { env } = getCloudflareContext();
  return env.PORTFOLIO_KV;
}

export async function readPersistedSiteConfig(): Promise<SiteConfig> {
  try {
    const saved = await getKV().get<Partial<SiteConfig>>(
      PROFILE_KEY,
      'json',
    );

    if (!saved) return SITE_CONFIG;

    return mergeSiteConfig(SITE_CONFIG, saved);
  } catch (error) {
    console.error('Gagal membaca profil dari Cloudflare KV:', error);
    return SITE_CONFIG;
  }
}

export async function writePersistedSiteConfig(
  nextConfig: SiteConfig,
): Promise<SiteConfig> {
  const merged = mergeSiteConfig(SITE_CONFIG, nextConfig);

  await getKV().put(PROFILE_KEY, JSON.stringify(merged));

  return merged;
}

export interface StoredPhotoMeta {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  updatedAt: number;
  sizeBytes: number;
}

export async function overwriteProfilePhoto(
  _bytes: Uint8Array,
  _mimeType: 'image/jpeg' | 'image/png' | 'image/webp',
): Promise<{ photoUrl: string; meta: StoredPhotoMeta }> {
  throw new Error(
    'Upload foto belum diaktifkan. Penyimpanan R2 belum dikonfigurasi.',
  );
}

export async function readProfilePhoto(): Promise<{
  bytes: Uint8Array;
  meta: StoredPhotoMeta;
} | null> {
  return null;
}
