
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '@/components/AdminAuthProvider';

export default function AdminLoginPage() {
  const router = useRouter();
  const { token, setSession } = useAdminAuth();

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [isConfigured, setIsConfigured] = useState(true);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (token) {
      router.replace('/admin');
      return;
    }

    let cancelled = false;

    fetch('/api/admin/status', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: unknown) => {
        const result = data as {
          configured?: boolean;
          usernameHint?: string;
        };

        if (cancelled) return;

        setIsConfigured(Boolean(result.configured));

        if (result.usernameHint) {
          setUsername(result.usernameHint);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Gagal memeriksa status server admin.');
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingStatus(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isConfigured && password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setSubmitting(true);

    try {
      const endpoint = isConfigured ? '/api/admin/login' : '/api/admin/claim';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = (await res.json()) as {
        token?: string;
        username?: string;
        error?: string;
      };

      if (!res.ok || !data.token) {
        setError(data.error || 'Login gagal. Periksa kembali data Anda.');
        setSubmitting(false);
        return;
      }

      setSession(data.token, data.username || username.trim() || 'admin');
      router.push('/admin');
    } catch {
      setError('Terjadi kesalahan jaringan. Coba beberapa saat lagi.');
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#070709] px-6 py-12 text-[#F4F3EF]">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-8 inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[#A9A8A2] hover:text-[#E5C158] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Portofolio</span>
        </Link>

        <div className="glass-surface rounded-2xl p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#E5C158]">
              {isConfigured ? (
                <Lock className="h-5 w-5" aria-hidden="true" />
              ) : (
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-[#F7F6F2]">
                {checkingStatus
                  ? 'Memuat Portal Admin...'
                  : isConfigured
                    ? 'Masuk Dashboard Admin'
                    : 'Aktivasi Akun Admin'}
              </h1>
              <p className="mt-0.5 text-xs text-[#9C9A92]">
                {isConfigured
                  ? 'Kelola profil, foto, nomor HP, alamat, dan tautan media sosial.'
                  : 'Pengaturan kata sandi pertama kali untuk mengamankan dashboard Anda.'}
              </p>
            </div>
          </div>

          {checkingStatus ? (
            <div className="mt-8 space-y-4">
              <div className="h-11 animate-pulse rounded-lg bg-white/[0.05]" />
              <div className="h-11 animate-pulse rounded-lg bg-white/[0.05]" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              {!isConfigured && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 p-3.5 text-xs leading-relaxed text-[#F4DC94]">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Kata sandi admin belum disetel di server. Buat kata sandi
                    pilihan Anda di sini untuk mengklaim akses admin (atau atur{' '}
                    <code className="font-mono">ADMIN_PASSWORD</code> di menu
                    Secrets).
                  </span>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/35 bg-rose-950/40 px-4 py-3 text-xs text-rose-200"
                >
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-username"
                  className="block text-xs font-medium text-[#C8C6BE]"
                >
                  Username
                </label>
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#F4F3EF] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-[#C8C6BE]"
                >
                  Kata Sandi
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete={isConfigured ? 'current-password' : 'new-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full rounded-lg border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#F4F3EF] placeholder:text-[#6E6C66] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              {!isConfigured && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-xs font-medium text-[#C8C6BE]"
                  >
                    Ulangi Kata Sandi
                  </label>
                  <input
                    id="admin-password-confirm"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Konfirmasi kata sandi"
                    className="w-full rounded-lg border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#F4F3EF] placeholder:text-[#6E6C66] focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#E5C158] disabled:opacity-60"
              >
                {submitting
                  ? 'Memproses...'
                  : isConfigured
                    ? 'Masuk ke Dashboard'
                    : 'Aktifkan & Masuk'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
