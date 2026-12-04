'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { BrandLogo } from '@/components/BrandMark';

interface LoginFormProps {
  previewMode: boolean;
  initialNeedsBootstrap: boolean;
  nextPath: string;
  initialReason?: string;
}

export function LoginForm({
  previewMode,
  initialNeedsBootstrap,
  nextPath,
  initialReason,
}: LoginFormProps) {
  const router = useRouter();
  const [needsBootstrap, setNeedsBootstrap] = useState(initialNeedsBootstrap);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(
    initialReason === 'inactive'
      ? 'Akun Anda berstatus nonaktif dan tidak dapat mengakses panel admin.'
      : ''
  );

  // State untuk setup akun pratinjau pertama kali saat Supabase belum dihubungkan
  const [adminNama, setAdminNama] = useState('Pengurus Admin PKBM Bintang');
  const [adminEmail, setAdminEmail] = useState('admin@pkbmbintang.test');
  const [adminPassword, setAdminPassword] = useState('');
  const [tutorNama, setTutorNama] = useState('Tutor PKBM Bintang');
  const [tutorEmail, setTutorEmail] = useState('tutor@pkbmbintang.test');
  const [tutorPassword, setTutorPassword] = useState('');
  const [showBootPassword, setShowBootPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [bootstrapLoading, setBootstrapLoading] = useState(false);
  const [bootstrapError, setBootstrapError] = useState('');
  const [bootstrapSuccess, setBootstrapSuccess] = useState('');

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Email dan kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const body = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !body.ok) {
        setErrorMessage(body.message || 'Email atau kata sandi tidak sesuai.');
        setSubmitting(false);
        return;
      }

      const target = nextPath.startsWith('/admin') ? nextPath : '/admin';
      router.push(target);
      router.refresh();
    } catch {
      setErrorMessage('Terjadi gangguan koneksi saat mencoba masuk. Silakan coba lagi.');
      setSubmitting(false);
    }
  }

  async function handleBootstrapSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBootstrapError('');
    setBootstrapSuccess('');

    if (!adminEmail.trim() || adminPassword.length < 8) {
      setBootstrapError('Email admin valid dan kata sandi minimal 8 karakter wajib diisi.');
      return;
    }
    if (tutorEmail.trim() && tutorPassword.length > 0 && tutorPassword.length < 8) {
      setBootstrapError('Kata sandi tutor minimal 8 karakter.');
      return;
    }

    setBootstrapLoading(true);
    try {
      const res = await fetch('/api/auth/preview-bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminNama: adminNama.trim(),
          adminEmail: adminEmail.trim(),
          adminPassword,
          tutorNama: tutorPassword ? tutorNama.trim() : '',
          tutorEmail: tutorPassword ? tutorEmail.trim() : '',
          tutorPassword: tutorPassword || '',
          autoLogin: true,
        }),
      });
      const body = (await res.json()) as {
        ok?: boolean;
        autoLoggedIn?: boolean;
        message?: string;
      };
      if (!res.ok || !body.ok) {
        setBootstrapError(body.message || 'Gagal menyiapkan akun awal pratinjau.');
        setBootstrapLoading(false);
        return;
      }

      if (body.autoLoggedIn) {
        const target = nextPath.startsWith('/admin') ? nextPath : '/admin';
        router.push(target);
        router.refresh();
        return;
      }

      setNeedsBootstrap(false);
      setEmail(adminEmail.trim());
      setBootstrapSuccess('Akun pratinjau tersimpan. Silakan masuk menggunakan email dan kata sandi Anda.');
    } catch {
      setBootstrapError('Gagal menghubungi server pratinjau.');
    } finally {
      setBootstrapLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-kertas text-tinta">
      <div className="h-1 w-full bg-hijau" />
      <header className="border-b border-garis bg-kertas">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-serif text-lg font-semibold text-ungu hover:text-hijau"
          >
            <BrandLogo size="sm" />
            <span>PKBM Bintang</span>
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center text-sm font-medium text-hijau underline underline-offset-4 hover:text-ungu"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="border border-garis border-t-2 border-t-hijau bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] bg-kertas-gelap text-hijau">
              <Lock className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div>
              <p className="text-xs font-semibold text-ungu">Portal Pengelola Lembaga</p>
              <h1 className="font-serif text-2xl font-semibold text-tinta">
                Masuk Panel Admin PKBM Bintang
              </h1>
            </div>
          </div>

          <p className="mt-3 text-sm text-tinta-redup">
            Masuk menggunakan akun pengurus (Admin) atau Tutor yang terdaftar untuk mengelola
            berita, kegiatan, konten situs, dan data pendaftar.
          </p>

          {previewMode && (
            <div className="mt-4 border border-garis bg-kertas-gelap p-3.5 text-xs text-tinta">
              <p className="font-semibold text-ungu">Mode Pratinjau Lokal (Sesi Server Aplikasi)</p>
              <p className="mt-1 text-tinta-redup">
                Tabel autentikasi Supabase belum dimigrasi atau berjalan dalam mode pratinjau lokal.
                Sesi pengurus berjalan aman di server lokal dan otomatis beralih ke Supabase Auth
                setelah skema SQL dijalankan.
              </p>
            </div>
          )}

          {bootstrapSuccess && (
            <div className="mt-4 flex items-start gap-2.5 border border-hijau bg-kertas-gelap p-3.5 text-sm text-hijau">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{bootstrapSuccess}</span>
            </div>
          )}

          {previewMode && needsBootstrap ? (
            <form
              onSubmit={handleBootstrapSubmit}
              data-testid="preview-bootstrap-form"
              className="mt-6 space-y-5 border-t border-garis pt-6"
            >
              <div>
                <h2 className="font-serif text-lg font-semibold text-tinta">
                  Buat ID &amp; Kata Sandi Admin Sementara
                </h2>
                <p className="mt-1 text-xs text-tinta-redup">
                  Tentukan email serta kata sandi pilihan Anda (minimal 8 karakter). Setelah disimpan,
                  Anda langsung masuk ke Panel Admin secara otomatis.
                </p>
              </div>

              {bootstrapError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 border border-merah bg-kertas p-3 text-sm font-medium text-merah"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{bootstrapError}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label htmlFor="boot-admin-nama" className="block text-sm font-semibold text-tinta">
                    Nama Admin
                  </label>
                  <input
                    id="boot-admin-nama"
                    data-testid="boot-admin-nama"
                    type="text"
                    required
                    value={adminNama}
                    onChange={(e) => setAdminNama(e.target.value)}
                    className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-base text-tinta"
                  />
                </div>
                <div>
                  <label htmlFor="boot-admin-email" className="block text-sm font-semibold text-tinta">
                    Email Admin
                  </label>
                  <input
                    id="boot-admin-email"
                    data-testid="boot-admin-email"
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-base text-tinta"
                  />
                </div>
                <div>
                  <label
                    htmlFor="boot-admin-password"
                    className="block text-sm font-semibold text-tinta"
                  >
                    Kata Sandi Admin (minimal 8 karakter)
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="boot-admin-password"
                      data-testid="boot-admin-password"
                      type={showBootPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Minimal 8 karakter"
                      className="h-12 w-full rounded-[4px] border border-tinta bg-white pl-3.5 pr-12 text-base text-tinta"
                    />
                    <button
                      type="button"
                      onClick={() => setShowBootPassword((v) => !v)}
                      aria-label={showBootPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                      className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[4px] text-tinta-redup hover:text-tinta"
                    >
                      {showBootPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t border-garis pt-4">
                <p className="text-xs font-semibold text-ungu">
                  Akun Tutor Uji (Opsional — dapat juga dibuat nanti di menu Akun Tutor)
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="boot-tutor-email"
                      className="block text-xs font-semibold text-tinta"
                    >
                      Email Tutor
                    </label>
                    <input
                      id="boot-tutor-email"
                      data-testid="boot-tutor-email"
                      type="email"
                      value={tutorEmail}
                      onChange={(e) => setTutorEmail(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-[4px] border border-garis bg-white px-3 text-sm text-tinta"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="boot-tutor-password"
                      className="block text-xs font-semibold text-tinta"
                    >
                      Kata Sandi Tutor
                    </label>
                    <input
                      id="boot-tutor-password"
                      data-testid="boot-tutor-password"
                      type="password"
                      value={tutorPassword}
                      onChange={(e) => setTutorPassword(e.target.value)}
                      placeholder="Kosongkan jika belum"
                      className="mt-1.5 h-11 w-full rounded-[4px] border border-garis bg-white px-3 text-sm text-tinta"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={bootstrapLoading}
                data-testid="boot-submit"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[4px] bg-hijau px-6 py-3 text-base font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap disabled:opacity-60"
              >
                {bootstrapLoading
                  ? 'Menyimpan & Membuka Panel...'
                  : 'Simpan & Masuk ke Panel Admin'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-5 border-t border-garis pt-6">
              {errorMessage && (
                <div
                  role="alert"
                  data-testid="login-error"
                  className="flex items-start gap-2.5 border border-merah bg-kertas p-3.5 text-sm font-medium text-merah"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div>
                <label htmlFor="login-email" className="block text-sm font-semibold text-tinta">
                  Email
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  data-testid="login-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pengurus@pkbmbintang.sch.id"
                  className="mt-2 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-base text-tinta"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-semibold text-tinta">
                  Kata Sandi
                </label>
                <div className="relative mt-2">
                  <input
                    id="login-password"
                    name="password"
                    type={showLoginPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    data-testid="login-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="h-12 w-full rounded-[4px] border border-tinta bg-white pl-3.5 pr-12 text-base text-tinta"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((v) => !v)}
                    aria-label={showLoginPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[4px] text-tinta-redup hover:text-tinta"
                  >
                    {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                data-testid="login-submit"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[4px] bg-hijau px-6 py-3 text-base font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap disabled:opacity-60"
              >
                {submitting ? 'Memeriksa Sesi...' : 'Masuk ke Panel Admin'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
