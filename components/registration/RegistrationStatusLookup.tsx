'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Clock3, Search, XCircle } from 'lucide-react';
import { formatTanggalIndonesia } from '@/lib/utils/format';
import { registrationStatusLookupSchema } from '@/lib/validation/registration';
import type { RegistrationStatus } from '@/lib/types';

interface RegistrationStatusLookupProps {
  initialRef?: string;
  whatsappBaseUrl: string;
}

interface LookupResult {
  nomor_referensi: string;
  nama_inisial: string;
  program: string;
  status: RegistrationStatus;
  catatan_ringkas: string;
  created_at: string;
  updated_at: string;
}

type FieldErrors = Partial<Record<'nomor_referensi' | 'tanggal_lahir', string>>;

const STATUS_STYLE_MAP: Record<
  RegistrationStatus,
  { borderClass: string; textClass: string; label: string }
> = {
  Baru: {
    borderClass: 'border-tinta text-tinta',
    textClass: 'text-tinta',
    label: 'Baru Diterima',
  },
  Dihubungi: {
    borderClass: 'border-ungu text-ungu',
    textClass: 'text-ungu',
    label: 'Sedang Dihubungi',
  },
  Terverifikasi: {
    borderClass: 'border-hijau text-hijau',
    textClass: 'text-hijau',
    label: 'Terverifikasi',
  },
  Ditolak: {
    borderClass: 'border-merah text-merah',
    textClass: 'text-merah',
    label: 'Tidak Dilanjutkan',
  },
};

export function RegistrationStatusLookup({
  initialRef = '',
  whatsappBaseUrl,
}: RegistrationStatusLookupProps) {
  const [nomorReferensi, setNomorReferensi] = useState(initialRef.trim().toUpperCase());
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LookupResult | null>(null);

  const clearFieldError = (field: 'nomor_referensi' | 'tanggal_lahir') => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    setServerError(null);

    const parsed = registrationStatusLookupSchema.safeParse({
      nomor_referensi: nomorReferensi,
      tanggal_lahir: tanggalLahir,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as 'nomor_referensi' | 'tanggal_lahir' | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      setResult(null);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const response = await fetch('/api/registrations/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        fieldErrors?: FieldErrors;
        data?: LookupResult;
      };

      if (!response.ok || !payload.ok || !payload.data) {
        if (payload.fieldErrors) {
          setErrors(payload.fieldErrors);
        }
        setResult(null);
        setServerError(
          payload.message ||
            'Data pendaftaran tidak ditemukan. Periksa kembali nomor referensi dan tanggal lahir Anda.'
        );
        setLoading(false);
        return;
      }

      setResult(payload.data);
      setLoading(false);
    } catch {
      setResult(null);
      setServerError(
        'Koneksi terputus saat memeriksa status pendaftaran. Silakan coba beberapa saat lagi.'
      );
      setLoading(false);
    }
  };

  const statusVisual = result ? STATUS_STYLE_MAP[result.status] : null;
  const waHref = result
    ? `${whatsappBaseUrl}?text=${encodeURIComponent(
        `Halo pengurus PKBM Bintang, saya ingin mengonfirmasi status pendaftaran dengan nomor referensi ${result.nomor_referensi}.`
      )}`
    : `${whatsappBaseUrl}?text=${encodeURIComponent(
        'Halo pengurus PKBM Bintang, saya memerlukan bantuan pengecekan status pendaftaran.'
      )}`;

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        noValidate
        data-testid="form-cek-status"
        className="space-y-6 border border-garis border-t-2 border-t-hijau bg-kertas p-5 sm:p-8"
      >
        <div className="border-b border-garis pb-3">
          <h2 className="font-serif text-xl font-semibold text-tinta">
            Verifikasi Data Pendaftar
          </h2>
          <p className="mt-1 text-sm text-tinta-redup">
            Masukkan nomor referensi dan tanggal lahir calon peserta didik sesuai data saat
            mengisi formulir pra-pendaftaran.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            data-testid="cek-server-error"
            className="flex items-start gap-2.5 border border-merah bg-kertas-gelap p-4 text-sm font-medium text-merah"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2} />
            <span>{serverError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cek-nomor-referensi"
              className="block text-sm font-semibold text-tinta"
            >
              Nomor Referensi
            </label>
            <input
              id="cek-nomor-referensi"
              name="nomor_referensi"
              type="text"
              placeholder="Contoh: REG-20261202-0104"
              autoComplete="off"
              data-testid="cek-nomor-referensi"
              value={nomorReferensi}
              onChange={(e) => {
                setNomorReferensi(e.target.value.toUpperCase());
                clearFieldError('nomor_referensi');
              }}
              aria-invalid={Boolean(errors.nomor_referensi)}
              aria-describedby={errors.nomor_referensi ? 'error-cek-referensi' : undefined}
              className={`mt-2 h-12 w-full rounded-[4px] border bg-white px-3.5 font-mono text-base tabular-nums text-tinta ${
                errors.nomor_referensi ? 'border-merah' : 'border-tinta'
              }`}
            />
            {errors.nomor_referensi && (
              <p id="error-cek-referensi" className="mt-1.5 text-xs font-medium text-merah">
                {errors.nomor_referensi}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="cek-tanggal-lahir"
              className="block text-sm font-semibold text-tinta"
            >
              Tanggal Lahir Calon Peserta Didik
            </label>
            <input
              id="cek-tanggal-lahir"
              name="tanggal_lahir"
              type="date"
              data-testid="cek-tanggal-lahir"
              value={tanggalLahir}
              onChange={(e) => {
                setTanggalLahir(e.target.value);
                clearFieldError('tanggal_lahir');
              }}
              aria-invalid={Boolean(errors.tanggal_lahir)}
              aria-describedby={errors.tanggal_lahir ? 'error-cek-dob' : undefined}
              className={`mt-2 h-12 w-full rounded-[4px] border bg-white px-3.5 text-base tabular-nums text-tinta ${
                errors.tanggal_lahir ? 'border-merah' : 'border-tinta'
              }`}
            />
            {errors.tanggal_lahir && (
              <p id="error-cek-dob" className="mt-1.5 text-xs font-medium text-merah">
                {errors.tanggal_lahir}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-garis pt-5">
          <p className="text-xs text-tinta-redup">
            Demi privasi warga belajar, halaman ini hanya menampilkan ringkasan status dan inisial
            nama pendaftar.
          </p>
          <button
            type="submit"
            disabled={loading}
            data-testid="cek-submit"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-[4px] bg-hijau px-6 py-3 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search className="h-4 w-4 shrink-0" strokeWidth={2} />
            {loading ? 'Memeriksa Data...' : 'Periksa Status'}
          </button>
        </div>
      </form>

      {result && statusVisual && (
        <section
          aria-live="polite"
          data-testid="cek-result"
          className="border border-garis border-t-2 border-t-ungu bg-kertas p-5 sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-garis pb-5">
            <div>
              <p className="text-xs font-semibold text-tinta-redup">Nomor Referensi</p>
              <p
                data-testid="cek-result-ref"
                className="mt-1 font-mono text-xl font-semibold tabular-nums text-tinta sm:text-2xl"
              >
                {result.nomor_referensi}
              </p>
            </div>

            <div
              data-testid="cek-result-status"
              className={`inline-flex items-center gap-2 border px-3 py-1.5 text-sm font-semibold ${statusVisual.borderClass}`}
            >
              {result.status === 'Terverifikasi' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2} />
              ) : result.status === 'Ditolak' ? (
                <XCircle className="h-4 w-4 shrink-0" strokeWidth={2} />
              ) : (
                <Clock3 className="h-4 w-4 shrink-0" strokeWidth={2} />
              )}
              <span>{result.status}</span>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs font-semibold text-tinta-redup">Inisial Pendaftar</dt>
              <dd
                data-testid="cek-result-name"
                className="mt-1 text-base font-semibold text-tinta"
              >
                {result.nama_inisial}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-tinta-redup">Program Pilihan</dt>
              <dd className="mt-1 text-base font-semibold text-ungu">{result.program}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-tinta-redup">Tanggal Pengajuan</dt>
              <dd className="mt-1 text-sm font-medium tabular-nums text-tinta">
                {formatTanggalIndonesia(result.created_at)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-tinta-redup">Pembaruan Status</dt>
              <dd className="mt-1 text-sm font-medium tabular-nums text-tinta">
                {formatTanggalIndonesia(result.updated_at)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border border-garis bg-kertas-gelap p-4">
            <p className="text-xs font-semibold text-tinta-redup">
              Keterangan Tahap ({statusVisual.label})
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-tinta">
              {result.catatan_ringkas}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-4 border-t border-garis pt-5">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-[4px] bg-hijau px-5 py-2.5 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
            >
              Hubungi Pengurus via WhatsApp
            </a>
            <Link
              href="/pendaftaran/informasi"
              className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-[4px] border border-garis bg-kertas px-5 py-2.5 text-sm font-semibold text-tinta transition-colors duration-150 hover:border-tinta"
            >
              Lihat Daftar Berkas Wajib
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
