import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPercentage,
  formatEditorialIndex,
  buildServiceWhatsAppLink,
  getPhoneTelHref,
  getNextTypingState,
  validateSiteConfig,
  buildWhatsAppUrlFromPhone,
  mergeSiteConfig,
  parseSavedConfig,
  isSafeHttpUrl,
  detectImageMimeFromMagicBytes,
  MAX_SPECIALISTS,
  canAddSpecialist,
  syncProfessionsFromSkills,
} from './portfolio-helpers';
import { SITE_CONFIG } from './site-config';

test('clampPercentage bounds values between 0 and 100', () => {
  assert.equal(clampPercentage(95), 95);
  assert.equal(clampPercentage(120), 100);
  assert.equal(clampPercentage(-10), 0);
  assert.equal(clampPercentage(Number.NaN), 0);
});

test('formatEditorialIndex formats 0-based indices cleanly', () => {
  assert.equal(formatEditorialIndex(0), '01.');
  assert.equal(formatEditorialIndex(2), '03.');
  assert.equal(formatEditorialIndex(9), '10.');
});

test('buildServiceWhatsAppLink appends service title cleanly', () => {
  const result = buildServiceWhatsAppLink(
    'https://wa.me/6281234567890?text=Halo%20saya%20tertarik%20bekerja%20sama',
    'Optimasi SEO',
  );
  assert.ok(result.includes('wa.me/6281234567890'));
  assert.ok(result.includes('Optimasi+SEO') || result.includes('Optimasi%20SEO'));
});

test('getPhoneTelHref strips spaces and dashes', () => {
  assert.equal(getPhoneTelHref('+62 812-3456-7890'), 'tel:+6281234567890');
});

test('getNextTypingState cycles through professions cleanly', () => {
  const words = ['Web Developer', 'UI/UX Designer'];
  const step1 = getNextTypingState({
    words,
    wordIndex: 0,
    charIndex: 0,
    isDeleting: false,
  });
  assert.equal(step1.displayText, 'W');
  assert.equal(step1.nextIsDeleting, false);

  const stepFinishWord = getNextTypingState({
    words,
    wordIndex: 0,
    charIndex: words[0].length - 1,
    isDeleting: false,
  });
  assert.equal(stepFinishWord.displayText, 'Web Developer');
  assert.equal(stepFinishWord.nextIsDeleting, true);
  assert.equal(stepFinishWord.delayMs, 1800);

  const stepSwitchWord = getNextTypingState({
    words,
    wordIndex: 0,
    charIndex: 1,
    isDeleting: true,
  });
  assert.equal(stepSwitchWord.displayText, '');
  assert.equal(stepSwitchWord.nextWordIndex, 1);
  assert.equal(stepSwitchWord.nextIsDeleting, false);
});

test('validateSiteConfig passes on default SITE_CONFIG and catches invalid fields', () => {
  assert.deepEqual(validateSiteConfig(SITE_CONFIG), []);
  const invalid = mergeSiteConfig(SITE_CONFIG, { namaLengkap: '   ', nomorHpTampil: '' });
  assert.ok(validateSiteConfig(invalid).length >= 2);
});

test('buildWhatsAppUrlFromPhone normalizes Indonesian 08 and +62 numbers', () => {
  assert.equal(
    buildWhatsAppUrlFromPhone('0813-9876-5432'),
    'https://wa.me/6281398765432?text=Halo%20saya%20tertarik%20bekerja%20sama',
  );
  assert.equal(
    buildWhatsAppUrlFromPhone('+62 812-3456-7890'),
    'https://wa.me/6281234567890?text=Halo%20saya%20tertarik%20bekerja%20sama',
  );
});

test('parseSavedConfig safely falls back on malformed JSON', () => {
  assert.deepEqual(parseSavedConfig('{invalid', SITE_CONFIG), SITE_CONFIG);
  const updated = parseSavedConfig(
    JSON.stringify({ namaLengkap: 'Budi Santoso', alamat: 'Bandung, Indonesia' }),
    SITE_CONFIG,
  );
  assert.equal(updated.namaLengkap, 'Budi Santoso');
  assert.equal(updated.alamat, 'Bandung, Indonesia');
});

test('isSafeHttpUrl rejects javascript and data schemes', () => {
  assert.equal(isSafeHttpUrl('https://instagram.com/user'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>'), false);
});

test('detectImageMimeFromMagicBytes detects JPEG, PNG, and WEBP only', () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
  const text = new Uint8Array([0x3c, 0x73, 0x76, 0x67, 0x20, 0x78, 0x6d, 0x6c, 0, 0, 0, 0]);
  assert.equal(detectImageMimeFromMagicBytes(jpeg), 'image/jpeg');
  assert.equal(detectImageMimeFromMagicBytes(png), 'image/png');
  assert.equal(detectImageMimeFromMagicBytes(webp), 'image/webp');
  assert.equal(detectImageMimeFromMagicBytes(text), null);
});

test('syncProfessionsFromSkills syncs edited skills and enforces max 5 specialists', () => {
  assert.equal(MAX_SPECIALISTS, 5);
  assert.equal(canAddSpecialist(4), true);
  assert.equal(canAddSpecialist(5), false);

  const synced = syncProfessionsFromSkills([
    { nama: 'Web Development', persen: 95 },
    { nama: 'SEO & Digital Marketing', persen: 90 },
    { nama: 'Grapich Desaigner', persen: 88 },
  ]);
  assert.deepEqual(synced, [
    'Web Development',
    'SEO & Digital Marketing',
    'Grapich Desaigner',
  ]);
});
