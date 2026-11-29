import type { SiteConfig } from './site-config';

export function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function formatEditorialIndex(index: number): string {
  const num = Math.max(1, Math.floor(index) + 1);
  return `${num < 10 ? '0' : ''}${num}.`;
}

export function buildServiceWhatsAppLink(
  baseLink: string,
  serviceTitle: string,
): string {
  try {
    const url = new URL(baseLink);
    const currentText = url.searchParams.get('text') || 'Halo, saya tertarik bekerja sama';
    url.searchParams.set('text', `${currentText} terkait layanan ${serviceTitle}`);
    return url.toString();
  } catch {
    return baseLink;
  }
}

export function getPhoneTelHref(displayPhone: string): string {
  const cleaned = displayPhone.replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : 'tel:+6281234567890';
}

export function getNextTypingState(params: {
  words: string[];
  wordIndex: number;
  charIndex: number;
  isDeleting: boolean;
}): {
  displayText: string;
  nextWordIndex: number;
  nextCharIndex: number;
  nextIsDeleting: boolean;
  delayMs: number;
} {
  const { words, wordIndex, charIndex, isDeleting } = params;
  if (!words.length) {
    return {
      displayText: '',
      nextWordIndex: 0,
      nextCharIndex: 0,
      nextIsDeleting: false,
      delayMs: 500,
    };
  }

  const safeWordIndex = ((wordIndex % words.length) + words.length) % words.length;
  const currentWord = words[safeWordIndex];

  if (!isDeleting) {
    const nextChar = Math.min(currentWord.length, charIndex + 1);
    const finishedTyping = nextChar === currentWord.length;
    return {
      displayText: currentWord.slice(0, nextChar),
      nextWordIndex: safeWordIndex,
      nextCharIndex: nextChar,
      nextIsDeleting: finishedTyping,
      delayMs: finishedTyping ? 1800 : 75,
    };
  }

  const nextChar = Math.max(0, charIndex - 1);
  const finishedDeleting = nextChar === 0;
  return {
    displayText: currentWord.slice(0, nextChar),
    nextWordIndex: finishedDeleting ? (safeWordIndex + 1) % words.length : safeWordIndex,
    nextCharIndex: nextChar,
    nextIsDeleting: !finishedDeleting,
    delayMs: finishedDeleting ? 350 : 42,
  };
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function detectImageMimeFromMagicBytes(
  bytes: Uint8Array,
): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (bytes.length < 12) return null;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WEBP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  return null;
}

export const MAX_SPECIALISTS = 5;

export function canAddSpecialist(currentCount: number): boolean {
  return currentCount < MAX_SPECIALISTS;
}

export function syncProfessionsFromSkills(
  keahlian: Array<{ nama: string; persen: number }>,
): string[] {
  return keahlian
    .slice(0, MAX_SPECIALISTS)
    .map((item) => item.nama.trim())
    .filter(Boolean);
}

export function validateSiteConfig(config: SiteConfig): string[] {
  const errors: string[] = [];
  if (!config.namaLengkap.trim()) errors.push('Nama lengkap wajib diisi.');
  if (!config.alamat.trim()) errors.push('Alamat wajib diisi.');
  if (!config.nomorHpTampil.trim()) errors.push('Nomor HP wajib diisi.');
  if (!config.keahlian.length) {
    errors.push('Minimal harus ada 1 keahlian / spesialis.');
  }
  if (config.keahlian.length > MAX_SPECIALISTS) {
    errors.push(`Maksimal ${MAX_SPECIALISTS} keahlian / spesialis.`);
  }
  if (!config.daftarProfesi.length) errors.push('Daftar profesi minimal 1 item.');
  if (!isSafeHttpUrl(config.linkWhatsApp)) {
    errors.push('Link WhatsApp harus berupa URL http/https yang valid.');
  }
  for (const skill of config.keahlian) {
    if (!skill.nama.trim()) {
      errors.push('Nama keahlian / spesialis tidak boleh kosong.');
    }
    if (!Number.isFinite(skill.persen) || skill.persen < 0 || skill.persen > 100) {
      errors.push(`Persentase keahlian "${skill.nama || 'tanpa nama'}" harus 0-100.`);
    }
  }
  for (const social of config.sosialMedia) {
    if (!social.keyword.trim()) {
      errors.push('Nama platform sosial media wajib diisi.');
    }
    if (!isSafeHttpUrl(social.url)) {
      errors.push(
        `URL ${social.keyword || 'sosial media'} harus berupa URL http:// atau https:// yang valid.`,
      );
    }
  }
  return errors;
}

export function buildWhatsAppUrlFromPhone(
  displayPhone: string,
  message = 'Halo saya tertarik bekerja sama',
): string {
  const digitsOnly = displayPhone.replace(/\D/g, '');
  if (!digitsOnly) return '';
  const normalized = digitsOnly.startsWith('0')
    ? `62${digitsOnly.slice(1)}`
    : digitsOnly;
  const encodedMsg = encodeURIComponent(message);
  return `https://wa.me/${normalized}?text=${encodedMsg}`;
}

export function mergeSiteConfig(
  base: SiteConfig,
  patch: Partial<SiteConfig>,
): SiteConfig {
  const nextKeahlian =
    Array.isArray(patch.keahlian) && patch.keahlian.length > 0
      ? patch.keahlian.slice(0, MAX_SPECIALISTS).map((k) => ({
          nama: String(k.nama || ''),
          persen: clampPercentage(Number(k.persen)),
        }))
      : base.keahlian;

  const nextProfesi =
    Array.isArray(patch.keahlian) && patch.keahlian.length > 0
      ? syncProfessionsFromSkills(nextKeahlian)
      : Array.isArray(patch.daftarProfesi) && patch.daftarProfesi.length > 0
        ? patch.daftarProfesi
        : base.daftarProfesi;

  return {
    ...base,
    ...patch,
    daftarProfesi: nextProfesi.length > 0 ? nextProfesi : base.daftarProfesi,
    keahlian: nextKeahlian,
    layanan:
      Array.isArray(patch.layanan) && patch.layanan.length > 0
        ? patch.layanan
        : base.layanan,
    sosialMedia: Array.isArray(patch.sosialMedia)
      ? patch.sosialMedia
      : base.sosialMedia,
  };
}

export function parseSavedConfig(
  raw: string | null,
  fallback: SiteConfig,
): SiteConfig {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<SiteConfig>;
    if (!parsed || typeof parsed !== 'object') return fallback;
    return mergeSiteConfig(fallback, parsed);
  } catch {
    return fallback;
  }
}

