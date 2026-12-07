'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, ChevronDown } from 'lucide-react';
import {
  DEFAULT_PROGRAM_OPTIONS,
  registrationSchema,
  type RegistrationFieldName,
} from '@/lib/validation/registration';
import type { RegistrationFormValues } from '@/lib/types';
import { localizeValidationMessage, t } from '@/lib/i18n';
import type { Locale } from '@/lib/preferences';

interface RegistrationFormProps {
  programOptions?: string[];
  initialProgram?: string;
  locale: Locale;
}

type FieldErrors = Partial<Record<RegistrationFieldName, string>>;

export function RegistrationForm({
  programOptions = DEFAULT_PROGRAM_OPTIONS,
  initialProgram,
  locale,
}: RegistrationFormProps) {
  const router = useRouter();
  const options = programOptions.length > 0 ? programOptions : DEFAULT_PROGRAM_OPTIONS;
  const defaultProgram =
    initialProgram && options.includes(initialProgram)
      ? initialProgram
      : options[options.length - 1];

  const [values, setValues] = useState<RegistrationFormValues>({
    nama_calon: '',
    tanggal_lahir: '',
    program: defaultProgram,
    nama_wali: '',
    no_whatsapp: '',
    alamat: '',
    persetujuan_data: false,
  });

  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const clearFieldError = (field: RegistrationFieldName) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setServerError(null);

    const parsed = registrationSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as RegistrationFieldName | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = localizeValidationMessage(locale, issue.message);
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        fieldErrors?: FieldErrors;
        nomor_referensi?: string;
        program?: string;
      };

      if (!response.ok || !data.ok || !data.nomor_referensi) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setServerError(
          localizeValidationMessage(
            locale,
            data.message || 'Gagal mengirim formulir pendaftaran. Silakan periksa kembali data Anda.'
          )
        );
        setSubmitting(false);
        return;
      }

      const params = new URLSearchParams({
        ref: data.nomor_referensi,
        program: data.program || parsed.data.program,
      });
      router.push(`/daftar/konfirmasi?${params.toString()}`);
    } catch {
      setServerError(
        t(locale, 'formConnectionError')
      );
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-testid="form-reg"
      className="space-y-8 border border-garis border-t-2 border-t-hijau bg-kertas p-5 sm:p-8"
    >
      {serverError && (
        <div
          role="alert"
          data-testid="form-reg-server-error"
          className="flex items-start gap-2.5 border border-merah bg-kertas-gelap p-4 text-sm font-medium text-merah"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2} />
          <span>{serverError}</span>
        </div>
      )}

      {/* Bagian 1 */}
      <fieldset disabled={!interactive} className="space-y-5">
        <legend className="w-full border-b border-garis pb-2 font-serif text-xl font-semibold text-tinta">
          {t(locale, 'formApplicantSection')}
        </legend>

        <div>
          <label htmlFor="nama_calon" className="block text-sm font-semibold text-tinta">
            {t(locale, 'formApplicantName')}
          </label>
          <input
            id="nama_calon"
            name="nama_calon"
            type="text"
            autoComplete="name"
            data-testid="form-reg-nama"
            value={values.nama_calon}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, nama_calon: e.target.value }));
              clearFieldError('nama_calon');
            }}
            aria-invalid={Boolean(errors.nama_calon)}
            aria-describedby={errors.nama_calon ? 'error-nama_calon' : undefined}
            className={`mt-2 h-12 w-full rounded-[4px] border bg-white px-3.5 text-base text-tinta ${
              errors.nama_calon ? 'border-merah' : 'border-tinta'
            }`}
          />
          {errors.nama_calon && (
            <p
              id="error-nama_calon"
              data-testid="error-nama_calon"
              className="mt-2 flex items-start gap-2 text-sm font-medium text-merah"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
              <span>{errors.nama_calon}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="tanggal_lahir" className="block text-sm font-semibold text-tinta">
              {t(locale, 'formBirthDate')}
            </label>
            <input
              id="tanggal_lahir"
              name="tanggal_lahir"
              type="date"
              data-testid="form-reg-tanggal-lahir"
              value={values.tanggal_lahir}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, tanggal_lahir: e.target.value }));
                clearFieldError('tanggal_lahir');
              }}
              aria-invalid={Boolean(errors.tanggal_lahir)}
              aria-describedby={errors.tanggal_lahir ? 'error-tanggal_lahir' : undefined}
              className={`mt-2 h-12 w-full rounded-[4px] border bg-white px-3.5 text-base text-tinta ${
                errors.tanggal_lahir ? 'border-merah' : 'border-tinta'
              }`}
            />
            {errors.tanggal_lahir && (
              <p
                id="error-tanggal_lahir"
                data-testid="error-tanggal_lahir"
                className="mt-2 flex items-start gap-2 text-sm font-medium text-merah"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                <span>{errors.tanggal_lahir}</span>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="program" className="block text-sm font-semibold text-tinta">
              {t(locale, 'formProgram')}
            </label>
            <div className="relative mt-2">
              <select
                id="program"
                name="program"
                data-testid="form-reg-program"
                value={values.program}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, program: e.target.value }));
                  clearFieldError('program');
                }}
                aria-invalid={Boolean(errors.program)}
                aria-describedby={errors.program ? 'error-program' : undefined}
                className={`h-12 w-full appearance-none rounded-[4px] border bg-white pl-3.5 pr-10 text-base text-tinta ${
                  errors.program ? 'border-merah' : 'border-tinta'
                }`}
              >
                {options.map((prog) => (
                  <option key={prog} value={prog}>
                    {prog}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-tinta"
              />
            </div>
            {errors.program && (
              <p
                id="error-program"
                data-testid="error-program"
                className="mt-2 flex items-start gap-2 text-sm font-medium text-merah"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                <span>{errors.program}</span>
              </p>
            )}
          </div>
        </div>
      </fieldset>

      {/* Bagian 2 */}
      <fieldset disabled={!interactive} className="space-y-5">
        <legend className="w-full border-b border-garis pb-2 font-serif text-xl font-semibold text-tinta">
          {t(locale, 'formGuardianSection')}
        </legend>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="nama_wali" className="block text-sm font-semibold text-tinta">
              {t(locale, 'formGuardianName')}
            </label>
            <input
              id="nama_wali"
              name="nama_wali"
              type="text"
              data-testid="form-reg-nama-wali"
              value={values.nama_wali}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, nama_wali: e.target.value }));
                clearFieldError('nama_wali');
              }}
              aria-invalid={Boolean(errors.nama_wali)}
              aria-describedby={errors.nama_wali ? 'error-nama_wali' : undefined}
              className={`mt-2 h-12 w-full rounded-[4px] border bg-white px-3.5 text-base text-tinta ${
                errors.nama_wali ? 'border-merah' : 'border-tinta'
              }`}
            />
            {errors.nama_wali && (
              <p
                id="error-nama_wali"
                data-testid="error-nama_wali"
                className="mt-2 flex items-start gap-2 text-sm font-medium text-merah"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                <span>{errors.nama_wali}</span>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="no_whatsapp" className="block text-sm font-semibold text-tinta">
              {t(locale, 'formWhatsapp')}
            </label>
            <input
              id="no_whatsapp"
              name="no_whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              data-testid="form-reg-whatsapp"
              value={values.no_whatsapp}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, no_whatsapp: e.target.value }));
                clearFieldError('no_whatsapp');
              }}
              aria-invalid={Boolean(errors.no_whatsapp)}
              aria-describedby={errors.no_whatsapp ? 'error-no_whatsapp' : 'hint-no_whatsapp'}
              className={`mt-2 h-12 w-full rounded-[4px] border bg-white px-3.5 text-base text-tinta ${
                errors.no_whatsapp ? 'border-merah' : 'border-tinta'
              }`}
            />
            <p id="hint-no_whatsapp" className="mt-1.5 text-xs text-tinta-redup">
              {t(locale, 'formPhoneHint')}
            </p>
            {errors.no_whatsapp && (
              <p
                id="error-no_whatsapp"
                data-testid="error-no_whatsapp"
                className="mt-2 flex items-start gap-2 text-sm font-medium text-merah"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                <span>{errors.no_whatsapp}</span>
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="alamat" className="block text-sm font-semibold text-tinta">
            {t(locale, 'formAddress')}
          </label>
          <textarea
            id="alamat"
            name="alamat"
            rows={3}
            data-testid="form-reg-alamat"
            value={values.alamat}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, alamat: e.target.value }));
              clearFieldError('alamat');
            }}
            aria-invalid={Boolean(errors.alamat)}
            aria-describedby={errors.alamat ? 'error-alamat' : undefined}
            className={`mt-2 w-full rounded-[4px] border bg-white p-3.5 text-base text-tinta ${
              errors.alamat ? 'border-merah' : 'border-tinta'
            }`}
          />
          {errors.alamat && (
            <p
              id="error-alamat"
              data-testid="error-alamat"
              className="mt-2 flex items-start gap-2 text-sm font-medium text-merah"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
              <span>{errors.alamat}</span>
            </p>
          )}
        </div>
      </fieldset>

      {/* Bagian 3: Persetujuan */}
      <fieldset disabled={!interactive} className="border-t border-garis pt-6">
        <legend className="sr-only">{t(locale, 'formConsentLegend')}</legend>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            id="persetujuan_data"
            name="persetujuan_data"
            type="checkbox"
            data-testid="form-reg-persetujuan"
            checked={values.persetujuan_data}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, persetujuan_data: e.target.checked }));
              clearFieldError('persetujuan_data');
            }}
            aria-invalid={Boolean(errors.persetujuan_data)}
            aria-describedby={errors.persetujuan_data ? 'error-persetujuan_data' : undefined}
            className="mt-1 h-5 w-5 shrink-0 rounded-[4px] border border-tinta accent-hijau"
          />
          <span className="text-sm text-tinta">
            {t(locale, 'formConsent')}
          </span>
        </label>
        {errors.persetujuan_data && (
          <p
            id="error-persetujuan_data"
            data-testid="error-persetujuan_data"
            className="mt-2 flex items-start gap-2 text-sm font-medium text-merah"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
            <span>{errors.persetujuan_data}</span>
          </p>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center gap-4 border-t border-garis pt-6">
        <button
          type="submit"
          disabled={!interactive || submitting}
          data-testid="form-reg-submit"
          className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] bg-hijau px-7 py-3 text-base font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap disabled:cursor-not-allowed disabled:bg-tinta-redup"
        >
          {submitting ? t(locale, 'formSending') : t(locale, 'formSubmit')}
        </button>
        <p className="text-xs text-tinta-redup">
          {t(locale, 'formNoFee')}
        </p>
      </div>
    </form>
  );
}
