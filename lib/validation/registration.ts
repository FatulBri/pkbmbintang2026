import { z } from 'zod';

export const DEFAULT_PROGRAM_OPTIONS = ['Paket A', 'Paket B', 'Paket C IPS'];

export function isValidIndonesianPhone(value: string): boolean {
  const trimmed = value.trim();
  if (!/^[+\d\s-]+$/.test(trimmed)) return false;
  const compact = trimmed.replace(/[\s-]/g, '');
  if (!(compact.startsWith('08') || compact.startsWith('+62') || compact.startsWith('62'))) {
    return false;
  }
  const digits = compact.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function normalizeWhatsAppNumber(value: string): string {
  const digits = value.trim().replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function isValidBirthDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return false;
  }

  const now = new Date();
  const minYear = 1935;
  if (year < minYear) return false;
  if (date.getTime() > now.getTime()) return false;

  const ageApprox = now.getUTCFullYear() - year;
  return ageApprox >= 5 && ageApprox <= 90;
}

export const registrationSchema = z.object({
  nama_calon: z
    .string()
    .trim()
    .min(3, 'Nama calon peserta didik minimal 3 karakter.')
    .max(120, 'Nama calon peserta didik maksimal 120 karakter.'),
  tanggal_lahir: z
    .string()
    .trim()
    .min(1, 'Tanggal lahir wajib diisi.')
    .refine(isValidBirthDate, 'Masukkan tanggal lahir yang valid (usia 5 hingga 90 tahun).'),
  program: z.string().trim().min(2, 'Pilih salah satu program yang tersedia.'),
  nama_wali: z
    .string()
    .trim()
    .min(3, 'Nama orang tua atau wali minimal 3 karakter.')
    .max(120, 'Nama orang tua atau wali maksimal 120 karakter.'),
  no_whatsapp: z
    .string()
    .trim()
    .min(1, 'Nomor WhatsApp wajib diisi.')
    .refine(
      isValidIndonesianPhone,
      'Nomor WhatsApp harus diawali 08 atau +62 (10–15 digit angka).'
    ),
  alamat: z
    .string()
    .trim()
    .min(8, 'Alamat singkat minimal 8 karakter (cantumkan kampung/jalan atau desa).')
    .max(300, 'Alamat singkat maksimal 300 karakter.'),
  persetujuan_data: z
    .boolean()
    .refine(
      (val) => val === true,
      'Anda wajib mencentang persetujuan penggunaan data sebelum mengirim.'
    ),
});

export type RegistrationPayload = z.infer<typeof registrationSchema>;
export type RegistrationFieldName = keyof RegistrationPayload;

export const registrationStatusLookupSchema = z.object({
  nomor_referensi: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^REG-\d{8}-[A-Z0-9]{4,8}$/,
      'Format nomor referensi tidak valid (contoh: REG-20261202-0104).'
    ),
  tanggal_lahir: z
    .string()
    .trim()
    .min(1, 'Tanggal lahir wajib diisi.')
    .refine(isValidBirthDate, 'Masukkan tanggal lahir yang valid.'),
});

export type RegistrationStatusLookupPayload = z.infer<
  typeof registrationStatusLookupSchema
>;

export function maskApplicantName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '***';
  return parts
    .map((part) => {
      const first = part.slice(0, 1).toUpperCase();
      return part.length <= 1 ? `${first}***` : `${first}***`;
    })
    .join(' ');
}

