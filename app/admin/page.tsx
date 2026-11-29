
'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  ExternalLink,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import defaultPortrait from '@/src/assets/images/about_portrait_editorial_1795923254678.jpg';
import { useAdminAuth } from '@/components/AdminAuthProvider';
import { SITE_CONFIG, type SiteConfig, type SkillItem, type SocialMediaItem } from '@/lib/site-config';
import {
  buildWhatsAppUrlFromPhone,
  canAddSpecialist,
  clampPercentage,
  MAX_SPECIALISTS,
  syncProfessionsFromSkills,
  validateSiteConfig,
} from '@/lib/portfolio-helpers';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { token, username, clearSession } = useAdminAuth();

  const [loading, setLoading] = useState(true);
  const [namaLengkap, setNamaLengkap] = useState(SITE_CONFIG.namaLengkap);
  const [teksTandaTangan, setTeksTandaTangan] = useState(
    SITE_CONFIG.teksTandaTangan,
  );
  const [alamat, setAlamat] = useState(SITE_CONFIG.alamat);
  const [deskripsiSingkat, setDeskripsiSingkat] = useState(
    SITE_CONFIG.deskripsiSingkat,
  );
  const [nomorHpTampil, setNomorHpTampil] = useState(
    SITE_CONFIG.nomorHpTampil,
  );
  const [linkWhatsApp, setLinkWhatsApp] = useState(SITE_CONFIG.linkWhatsApp);
  const [keahlian, setKeahlian] = useState<SkillItem[]>(SITE_CONFIG.keahlian);
  const [sosialMedia, setSosialMedia] = useState<SocialMediaItem[]>(
    SITE_CONFIG.sosialMedia,
  );
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [fullConfig, setFullConfig] = useState<SiteConfig>(SITE_CONFIG);

  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      router.replace('/admin/login');
      return;
    }

    let cancelled = false;
    fetch('/api/profile', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: unknown) => {
        const result = data as SiteConfig;

        if (cancelled) return;
        setFullConfig(result);
        setNamaLengkap(result.namaLengkap);
        setTeksTandaTangan(result.teksTandaTangan);
        setAlamat(result.alamat);
        setDeskripsiSingkat(result.deskripsiSingkat);
        setNomorHpTampil(result.nomorHpTampil);
        setLinkWhatsApp(result.linkWhatsApp);
        setKeahlian(result.keahlian);
        setSosialMedia(result.sosialMedia);
        setPhotoUrl(result.photoUrl);
      })
      .catch(() => {
        if (!cancelled) setErrorMessage('Gagal memuat data profil dari server.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, router]);

  if (!token) {
    return null;
  }

  const handlePhoneChange = (value: string) => {
    setNomorHpTampil(value);
    const autoUrl = buildWhatsAppUrlFromPhone(value);
    if (autoUrl) {
      setLinkWhatsApp(autoUrl);
    }
  };

  const handleSocialChange = (
    index: number,
    field: keyof SocialMediaItem,
    value: string,
  ) => {
    setSosialMedia((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  const handleAddSocial = () => {
    setSosialMedia((prev) => [
      ...prev,
      { keyword: 'LinkedIn', url: 'https://www.linkedin.com/in/profilanda/' },
    ]);
  };

  const handleRemoveSocial = (index: number) => {
    setSosialMedia((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSkillNameChange = (index: number, nama: string) => {
    setKeahlian((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, nama } : item)),
    );
  };

  const handleSkillPercentChange = (index: number, rawValue: string) => {
    const parsed = rawValue === '' ? 0 : clampPercentage(Number(rawValue));
    setKeahlian((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, persen: parsed } : item,
      ),
    );
  };

  const handleAddSkill = () => {
    setKeahlian((prev) => {
      if (!canAddSpecialist(prev.length)) return prev;
      return [...prev, { nama: 'Spesialis Baru', persen: 80 }];
    });
  };

  const handleRemoveSkill = (index: number) => {
    setKeahlian((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setUploadingPhoto(true);

    try {
      const formData = new FormData();
      formData.append('photo', file);

      const res = await fetch('/api/photo', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = (await res.json()) as {
        photoUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.photoUrl) {
        setErrorMessage(data.error || 'Gagal mengunggah foto.');
      } else {
        setPhotoUrl(data.photoUrl);
        setStatusMessage(
          'Foto profil berhasil diunggah dan langsung menimpa foto sebelumnya di server.',
        );
      }
    } catch {
      setErrorMessage('Terjadi kesalahan saat mengunggah foto.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const cleanedSkills = keahlian.slice(0, MAX_SPECIALISTS).map((s) => ({
      nama: s.nama.trim(),
      persen: clampPercentage(Number(s.persen)),
    }));

    const candidate: SiteConfig = {
      ...fullConfig,
      namaLengkap: namaLengkap.trim(),
      teksTandaTangan: teksTandaTangan.trim() || namaLengkap.trim(),
      alamat: alamat.trim(),
      deskripsiSingkat: deskripsiSingkat.trim() || fullConfig.deskripsiSingkat,
      nomorHpTampil: nomorHpTampil.trim(),
      linkWhatsApp: linkWhatsApp.trim(),
      keahlian: cleanedSkills,
      daftarProfesi: syncProfessionsFromSkills(cleanedSkills),
      sosialMedia: sosialMedia.map((s) => ({
        keyword: s.keyword.trim(),
        url: s.url.trim(),
      })),
    };

    const validationErrors = validateSiteConfig(candidate);
    if (validationErrors.length > 0) {
      setErrorMessage(validationErrors[0]);
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(candidate),
      });

      const data = (await res.json()) as SiteConfig & { error?: string };
      if (!res.ok) {
        setErrorMessage(data.error || 'Gagal menyimpan perubahan.');
      } else {
        setFullConfig(data);
        setStatusMessage(
          'Perubahan profil, alamat, nomor HP/WhatsApp, dan media sosial berhasil disimpan dan aktif di website.',
        );
      }
    } catch {
      setErrorMessage('Terjadi kesalahan jaringan saat menyimpan.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResetDefault = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setSavingProfile(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = (await res.json()) as SiteConfig & { error?: string };
      if (!res.ok) {
        setErrorMessage(data.error || 'Gagal mereset data.');
      } else {
        setFullConfig(data);
        setNamaLengkap(data.namaLengkap);
        setTeksTandaTangan(data.teksTandaTangan);
        setAlamat(data.alamat);
        setDeskripsiSingkat(data.deskripsiSingkat);
        setNomorHpTampil(data.nomorHpTampil);
        setLinkWhatsApp(data.linkWhatsApp);
        setKeahlian(data.keahlian);
        setSosialMedia(data.sosialMedia);
        setStatusMessage('Data profil dikembalikan ke pengaturan awal.');
      }
    } catch {
      setErrorMessage('Gagal mereset data ke pengaturan awal.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    router.push('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#070709] text-[#F4F3EF]">
      {/* Top Bar */}
      <header className="border-b border-white/[0.08] bg-[#0B0C10]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 py-4">
          <div className="flex items-center gap-4">
            <span className="font-display text-lg font-semibold text-[#F7F6F2] whitespace-nowrap">
              Dashboard Admin
            </span>
            <span className="hidden text-xs text-[#8D8B83] sm:inline">
              Masuk sebagai {username || 'admin'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#E4E2DA] hover:border-[#D4AF37]/50 hover:text-[#E5C158] transition-colors whitespace-nowrap"
            >
              <span>Lihat Website</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#C8C6BE] hover:border-rose-500/40 hover:text-rose-200 transition-colors whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-rose-500/35 bg-rose-950/40 px-4 py-3 text-xs text-rose-200"
          >
            {errorMessage}
          </div>
        )}

        {statusMessage && (
          <div
            role="status"
            className="mb-6 flex items-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-3 text-xs font-medium text-[#F4DC94]"
          >
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        {loading ? (
          <div className="space-y-6">
            <div className="h-48 animate-pulse rounded-2xl bg-white/[0.04]" />
            <div className="h-64 animate-pulse rounded-2xl bg-white/[0.04]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column: Photo Upload (Direct Overwrite) */}
            <section className="lg:col-span-4">
              <div className="glass-surface rounded-2xl p-6">
                <h2 className="font-display text-xl font-semibold text-[#F7F6F2]">
                  Foto Profil
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#9C9A92]">
                  Unggah foto baru (JPG, PNG, WebP maks. 5 MB). File lama
                  otomatis tertimpa agar hemat ruang penyimpanan.
                </p>

                <div className="relative mt-5 aspect-[3/4] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#101116]">
                  {photoUrl ? (
                    <Image
                      src={photoUrl}
                      alt={`Foto profil ${namaLengkap}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 320px"
                      referrerPolicy="no-referrer"
                      className="object-cover object-top"
                    />
                  ) : (
                    <Image
                      src={defaultPortrait}
                      alt={`Foto profil ${namaLengkap}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 320px"
                      referrerPolicy="no-referrer"
                      className="object-cover object-top"
                    />
                  )}
                </div>

                <label
                  htmlFor="photo-upload-input"
                  className="mt-5 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2.5 text-xs font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {uploadingPhoto ? 'Mengunggah Foto...' : 'Upload & Timpa Foto'}
                  </span>
                  <input
                    id="photo-upload-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingPhoto}
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </section>

            {/* Right Column: Profile, Address, Phone/WhatsApp, Social Backlinks */}
            <section className="lg:col-span-8">
              <form
                onSubmit={handleSaveProfile}
                className="glass-surface space-y-6 rounded-2xl p-6 sm:p-8"
              >
                <div className="space-y-4">
                  <h2 className="font-display text-xl font-semibold text-[#F7F6F2]">
                    Identitas, Alamat &amp; Kontak
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="dash-nama"
                        className="block text-xs font-medium text-[#C8C6BE]"
                      >
                        Nama Lengkap
                      </label>
                      <input
                        id="dash-nama"
                        type="text"
                        required
                        value={namaLengkap}
                        onChange={(e) => setNamaLengkap(e.target.value)}
                        className="w-full rounded-lg border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#F4F3EF] focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="dash-ttd"
                        className="block text-xs font-medium text-[#C8C6BE]"
                      >
                        Nama Tanda Tangan
                      </label>
                      <input
                        id="dash-ttd"
                        type="text"
                        value={teksTandaTangan}
                        onChange={(e) => setTeksTandaTangan(e.target.value)}
                        className="w-full rounded-lg border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#F4F3EF] focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="dash-alamat"
                      className="block text-xs font-medium text-[#C8C6BE]"
                    >
                      Alamat / Kota
                    </label>
                    <input
                      id="dash-alamat"
                      type="text"
                      required
                      value={alamat}
                      onChange={(e) => setAlamat(e.target.value)}
                      className="w-full rounded-lg border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#F4F3EF] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="dash-desc"
                      className="block text-xs font-medium text-[#C8C6BE]"
                    >
                      Deskripsi Perkenalan Singkat
                    </label>
                    <textarea
                      id="dash-desc"
                      rows={3}
                      value={deskripsiSingkat}
                      onChange={(e) => setDeskripsiSingkat(e.target.value)}
                      className="w-full rounded-lg border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#F4F3EF] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Phone & WhatsApp */}
                <div className="space-y-4 border-t border-white/[0.08] pt-6">
                  <h3 className="text-xs font-semibold tracking-wider text-[#D4AF37]">
                    Kontak HP &amp; Tautan WhatsApp
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="dash-hp"
                        className="block text-xs font-medium text-[#C8C6BE]"
                      >
                        Nomor HP Tampil
                      </label>
                      <input
                        id="dash-hp"
                        type="tel"
                        required
                        value={nomorHpTampil}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        className="w-full rounded-lg border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 font-mono text-sm text-[#F4F3EF] focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="dash-wa"
                        className="block text-xs font-medium text-[#C8C6BE]"
                      >
                        Tautan Backlink WhatsApp
                      </label>
                      <input
                        id="dash-wa"
                        type="url"
                        required
                        value={linkWhatsApp}
                        onChange={(e) => setLinkWhatsApp(e.target.value)}
                        className="w-full rounded-lg border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 font-mono text-xs text-[#D6D4CC] focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Kompetensi & Keahlian Inti + Auto-Synced Spesialis */}
                <div className="space-y-4 border-t border-white/[0.08] pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xs font-semibold tracking-wider text-[#D4AF37]">
                        Kompetensi &amp; Keahlian Inti (Otomatis jadi Spesialis)
                      </h3>
                      <p className="mt-1 text-xs text-[#9C9A92]">
                        Mengubah nama keahlian otomatis mengganti daftar teks Spesialis di bagian atas halaman ({keahlian.length}/{MAX_SPECIALISTS}).
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!canAddSpecialist(keahlian.length)}
                      onClick={handleAddSkill}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#E8E6DF] hover:border-[#D4AF37]/50 hover:text-[#E5C158] transition-colors disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {canAddSpecialist(keahlian.length)
                          ? 'Tambah Spesialis'
                          : 'Maksimal 5 Spesialis'}
                      </span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {keahlian.map((skill, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-1 gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 sm:grid-cols-12 sm:items-end"
                      >
                        <div className="space-y-1 sm:col-span-7">
                          <label
                            htmlFor={`dash-skill-name-${index}`}
                            className="block text-[11px] font-medium text-[#9C9A92]"
                          >
                            Nama Keahlian / Spesialis
                          </label>
                          <input
                            id={`dash-skill-name-${index}`}
                            type="text"
                            required
                            value={skill.nama}
                            onChange={(e) =>
                              handleSkillNameChange(index, e.target.value)
                            }
                            className="w-full rounded-lg border border-white/[0.1] bg-[#0B0C10] px-3 py-2 text-xs text-[#F4F3EF] focus:border-[#D4AF37] focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1 sm:col-span-4">
                          <label
                            htmlFor={`dash-skill-pct-${index}`}
                            className="block text-[11px] font-medium text-[#9C9A92]"
                          >
                            Persentase (%)
                          </label>
                          <input
                            id={`dash-skill-pct-${index}`}
                            type="number"
                            min={0}
                            max={100}
                            required
                            value={skill.persen}
                            onChange={(e) =>
                              handleSkillPercentChange(index, e.target.value)
                            }
                            className="w-full rounded-lg border border-white/[0.1] bg-[#0B0C10] px-3 py-2 font-mono text-xs tabular-nums text-[#E5C158] focus:border-[#D4AF37] focus:outline-none"
                          />
                        </div>

                        <div className="flex justify-end sm:col-span-1">
                          <button
                            type="button"
                            disabled={keahlian.length <= 1}
                            onClick={() => handleRemoveSkill(index)}
                            aria-label={`Hapus keahlian ${skill.nama || index + 1}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] text-[#9C9A92] hover:border-rose-500/40 hover:text-rose-300 transition-colors disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Social Media Backlinks */}
                <div className="space-y-4 border-t border-white/[0.08] pt-6">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-xs font-semibold tracking-wider text-[#D4AF37]">
                      Tautan Media Sosial (Facebook, Instagram, TikTok)
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddSocial}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#E8E6DF] hover:border-[#D4AF37]/50 hover:text-[#E5C158] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tambah Tautan</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {sosialMedia.map((item, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-1 gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 sm:grid-cols-12 sm:items-end"
                      >
                        <div className="space-y-1 sm:col-span-4">
                          <label
                            htmlFor={`dash-social-kw-${index}`}
                            className="block text-[11px] font-medium text-[#9C9A92]"
                          >
                            Anchor Text
                          </label>
                          <input
                            id={`dash-social-kw-${index}`}
                            type="text"
                            value={item.keyword}
                            onChange={(e) =>
                              handleSocialChange(index, 'keyword', e.target.value)
                            }
                            className="w-full rounded-lg border border-white/[0.1] bg-[#0B0C10] px-3 py-2 text-xs text-[#F4F3EF] focus:border-[#D4AF37] focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1 sm:col-span-7">
                          <label
                            htmlFor={`dash-social-url-${index}`}
                            className="block text-[11px] font-medium text-[#9C9A92]"
                          >
                            URL Backlink Profil
                          </label>
                          <input
                            id={`dash-social-url-${index}`}
                            type="url"
                            value={item.url}
                            onChange={(e) =>
                              handleSocialChange(index, 'url', e.target.value)
                            }
                            className="w-full rounded-lg border border-white/[0.1] bg-[#0B0C10] px-3 py-2 font-mono text-xs text-[#D6D4CC] focus:border-[#D4AF37] focus:outline-none"
                          />
                        </div>

                        <div className="flex justify-end sm:col-span-1">
                          <button
                            type="button"
                            onClick={() => handleRemoveSocial(index)}
                            aria-label={`Hapus tautan ${item.keyword || index + 1}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] text-[#9C9A92] hover:border-rose-500/40 hover:text-rose-300 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-6">
                  <button
                    type="button"
                    disabled={savingProfile}
                    onClick={handleResetDefault}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#C8C6BE] hover:text-[#F4F3EF] transition-colors disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Default</span>
                  </button>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D4AF37] px-6 py-2.5 text-sm font-semibold text-[#070709] hover:bg-[#E5C158] transition-colors disabled:opacity-60"
                  >
                    {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
