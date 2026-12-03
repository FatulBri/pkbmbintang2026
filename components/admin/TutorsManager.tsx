'use client';

import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, UserPlus } from 'lucide-react';
import type { StaffProfile } from '@/lib/types';

interface TutorsManagerProps {
  initialAccounts: StaffProfile[];
}

export function TutorsManager({ initialAccounts }: TutorsManagerProps) {
  const [accounts, setAccounts] = useState<StaffProfile[]>(initialAccounts);
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);

  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleCreateTutor(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setFeedback(null);
    setCreating(true);

    try {
      const res = await fetch('/api/admin/tutors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: nama.trim(),
          email: email.trim(),
          password,
        }),
      });
      const body = (await res.json()) as {
        ok?: boolean;
        account?: StaffProfile;
        message?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok || !body.ok || !body.account) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setFeedback({ type: 'err', text: body.message || 'Gagal menambah akun tutor.' });
        return;
      }

      setAccounts((prev) => [body.account!, ...prev]);
      setNama('');
      setEmail('');
      setPassword('');
      setFeedback({
        type: 'ok',
        text: `Akun tutor untuk ${body.account.nama} berhasil dibuat dan aktif.`,
      });
    } catch {
      setFeedback({ type: 'err', text: 'Gagal menghubungi server saat menambah tutor.' });
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleActive(account: StaffProfile) {
    setUpdatingId(account.id);
    setFeedback(null);
    try {
      const nextAktif = !account.aktif;
      const res = await fetch(`/api/admin/tutors/${account.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aktif: nextAktif }),
      });
      const body = (await res.json()) as {
        ok?: boolean;
        account?: StaffProfile;
        message?: string;
      };

      if (!res.ok || !body.ok || !body.account) {
        setFeedback({ type: 'err', text: body.message || 'Gagal mengubah status akun tutor.' });
        return;
      }

      setAccounts((prev) => prev.map((a) => (a.id === account.id ? body.account! : a)));
      setFeedback({
        type: 'ok',
        text: nextAktif
          ? `Akun ${account.nama} diaktifkan kembali.`
          : `Akun ${account.nama} dinonaktifkan dan tidak dapat masuk lagi.`,
      });
    } catch {
      setFeedback({ type: 'err', text: 'Gagal menghubungi server.' });
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleResetPassword(e: React.FormEvent, targetId: string) {
    e.preventDefault();
    if (newPassword.length < 8) {
      setFeedback({ type: 'err', text: 'Kata sandi baru minimal 8 karakter.' });
      return;
    }

    setUpdatingId(targetId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/tutors/${targetId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword }),
      });
      const body = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !body.ok) {
        setFeedback({ type: 'err', text: body.message || 'Gagal menyetel ulang kata sandi.' });
        return;
      }

      setResetTargetId(null);
      setNewPassword('');
      setFeedback({ type: 'ok', text: 'Kata sandi tutor berhasil diperbarui.' });
    } catch {
      setFeedback({ type: 'err', text: 'Gagal menghubungi server.' });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-garis pb-5">
        <p className="text-xs font-semibold text-ungu">Hak Akses Pengelola</p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-tinta sm:text-3xl">
          Kelola Akun Tutor
        </h1>
        <p className="mt-1 text-sm text-tinta-redup">
          Tambahkan akun tutor baru, nonaktifkan akses akun bila sudah tidak bertugas, atau setel
          ulang kata sandi tutor.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          data-testid="tutor-feedback"
          className={`flex items-start gap-2.5 border p-3.5 text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-hijau bg-kertas-gelap text-hijau'
              : 'border-merah bg-white text-merah'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Formulir Tambah Akun Tutor */}
      <form
        onSubmit={handleCreateTutor}
        data-testid="tutor-create-form"
        className="space-y-5 border border-garis border-t-2 border-t-hijau bg-white p-5 sm:p-7"
      >
        <div className="flex items-center gap-2.5 border-b border-garis pb-3">
          <UserPlus className="h-5 w-5 text-hijau" />
          <h2 className="font-serif text-xl font-semibold text-tinta">Tambah Akun Tutor Baru</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="tutor-nama" className="block text-sm font-semibold text-tinta">
              Nama Lengkap Tutor
            </label>
            <input
              id="tutor-nama"
              type="text"
              required
              data-testid="tutor-form-nama"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Ibu Rina Kartika"
              className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-sm text-tinta"
            />
            {fieldErrors.nama && (
              <p data-testid="error-nama" className="mt-1 text-xs font-medium text-merah">
                {fieldErrors.nama}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="tutor-email" className="block text-sm font-semibold text-tinta">
              Email Login Tutor
            </label>
            <input
              id="tutor-email"
              type="email"
              required
              data-testid="tutor-form-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tutor@pkbmbintang.sch.id"
              className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-sm text-tinta"
            />
            {fieldErrors.email && (
              <p data-testid="error-email" className="mt-1 text-xs font-medium text-merah">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="tutor-password" className="block text-sm font-semibold text-tinta">
              Kata Sandi Awal (min. 8 karakter)
            </label>
            <input
              id="tutor-password"
              type="password"
              required
              minLength={8}
              data-testid="tutor-form-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-sm text-tinta"
            />
            {fieldErrors.password && (
              <p data-testid="error-password" className="mt-1 text-xs font-medium text-merah">
                {fieldErrors.password}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={creating}
            data-testid="tutor-form-submit"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-6 py-2 text-sm font-semibold text-kertas hover:bg-hijau-gelap disabled:opacity-60"
          >
            {creating ? 'Membuat Akun...' : 'Buat Akun Tutor'}
          </button>
        </div>
      </form>

      {/* Daftar Akun */}
      <div className="overflow-x-auto border border-garis bg-white">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-garis bg-kertas">
              <th className="px-4 py-3 font-semibold text-tinta">Nama</th>
              <th className="px-4 py-3 font-semibold text-tinta">Email</th>
              <th className="px-4 py-3 font-semibold text-tinta">Peran</th>
              <th className="px-4 py-3 font-semibold text-tinta">Status</th>
              <th className="px-4 py-3 text-right font-semibold text-tinta">Tindakan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-garis">
            {accounts.map((acc) => (
              <React.Fragment key={acc.id}>
                <tr data-testid={`tutor-row-${acc.email}`} className="hover:bg-kertas/50">
                  <td className="px-4 py-3.5 font-semibold text-tinta">{acc.nama}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-tinta-redup">{acc.email}</td>
                  <td className="px-4 py-3.5 capitalize text-ungu">{acc.peran}</td>
                  <td className="px-4 py-3.5">
                    <span className={`font-semibold ${acc.aktif ? 'text-hijau' : 'text-merah'}`}>
                      {acc.aktif ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {acc.peran === 'tutor' ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={updatingId === acc.id}
                          data-testid={`tutor-toggle-${acc.email}`}
                          onClick={() => handleToggleActive(acc)}
                          className={`min-h-[36px] rounded-[4px] border px-3 py-1 text-xs font-semibold ${
                            acc.aktif
                              ? 'border-merah text-merah hover:bg-merah hover:text-kertas'
                              : 'border-hijau text-hijau hover:bg-hijau hover:text-kertas'
                          }`}
                        >
                          {acc.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                        <button
                          type="button"
                          data-testid={`tutor-reset-btn-${acc.email}`}
                          onClick={() => {
                            setResetTargetId(resetTargetId === acc.id ? null : acc.id);
                            setNewPassword('');
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border border-ungu px-3 py-1 text-xs font-semibold text-ungu hover:bg-ungu hover:text-kertas"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          <span>Setel Ulang Sandi</span>
                        </button>
                      </div>
                    ) : (
                      <p className="text-right text-xs text-tinta-redup">Admin Utama</p>
                    )}
                  </td>
                </tr>
                {resetTargetId === acc.id && (
                  <tr className="bg-kertas-gelap">
                    <td colSpan={5} className="px-4 py-4">
                      <form
                        onSubmit={(e) => handleResetPassword(e, acc.id)}
                        className="flex flex-wrap items-end gap-3"
                      >
                        <div className="min-w-[220px] flex-1">
                          <label
                            htmlFor={`reset-pw-${acc.id}`}
                            className="block text-xs font-semibold text-tinta"
                          >
                            Kata Sandi Baru untuk {acc.nama}
                          </label>
                          <input
                            id={`reset-pw-${acc.id}`}
                            type="password"
                            required
                            minLength={8}
                            data-testid="tutor-reset-password-input"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Minimal 8 karakter"
                            className="mt-1 h-11 w-full rounded-[4px] border border-tinta bg-white px-3 text-sm text-tinta"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={updatingId === acc.id}
                          data-testid="tutor-reset-submit"
                          className="min-h-[44px] rounded-[4px] bg-ungu px-4 py-2 text-xs font-semibold text-kertas hover:opacity-90"
                        >
                          Simpan Kata Sandi Baru
                        </button>
                        <button
                          type="button"
                          onClick={() => setResetTargetId(null)}
                          className="min-h-[44px] rounded-[4px] border border-garis bg-white px-4 py-2 text-xs font-semibold text-tinta"
                        >
                          Batal
                        </button>
                      </form>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
