import { z } from 'zod';

export function isSafeMediaUrl(value: string | null | undefined): boolean {
  if (!value || value.trim() === '') return true;
  const trimmed = value.trim();
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/api/media/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeExternalUrl(value: string | null | undefined): boolean {
  if (!value || value.trim() === '') return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}

export const loginSchema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid.'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter.'),
});

export const previewBootstrapSchema = z.object({
  adminNama: z.string().trim().min(2, 'Nama admin minimal 2 karakter.').max(100),
  adminEmail: z.string().trim().email('Masukkan email admin yang valid.'),
  adminPassword: z.string().min(8, 'Kata sandi admin minimal 8 karakter.').max(100),
  tutorNama: z.string().trim().max(100).optional().or(z.literal('')),
  tutorEmail: z.string().trim().email('Email tutor tidak valid.').optional().or(z.literal('')),
  tutorPassword: z
    .string()
    .min(8, 'Kata sandi tutor minimal 8 karakter.')
    .max(100)
    .optional()
    .or(z.literal('')),
  autoLogin: z.boolean().optional(),
});

export const newsFormSchema = z.object({
  judul: z
    .string()
    .trim()
    .min(4, 'Judul berita minimal 4 karakter.')
    .max(180, 'Judul berita maksimal 180 karakter.'),
  slug: z
    .string()
    .trim()
    .min(3, 'Slug berita minimal 3 karakter.')
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung (-).'),
  ringkasan: z
    .string()
    .trim()
    .min(10, 'Ringkasan berita minimal 10 karakter.')
    .max(360, 'Ringkasan berita maksimal 360 karakter.'),
  isi: z.string().trim().min(20, 'Isi berita minimal 20 karakter.').max(12000),
  gambar: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine(isSafeMediaUrl, 'Tautan gambar harus berupa URL http(s) atau unggahan media resmi.'),
  gambar_keterangan: z.string().trim().max(200).nullable().optional(),
  status: z.enum(['draf', 'terbit']),
});

export const activityFormSchema = z.object({
  judul: z
    .string()
    .trim()
    .min(4, 'Judul kegiatan minimal 4 karakter.')
    .max(180, 'Judul kegiatan maksimal 180 karakter.'),
  slug: z
    .string()
    .trim()
    .min(3, 'Slug kegiatan minimal 3 karakter.')
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung (-).'),
  tanggal: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal kegiatan harus berformat YYYY-MM-DD.'),
  lokasi: z.string().trim().min(3, 'Lokasi kegiatan wajib diisi.').max(200),
  deskripsi: z.string().trim().min(15, 'Deskripsi kegiatan minimal 15 karakter.').max(6000),
  foto: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine(isSafeMediaUrl, 'Tautan foto harus berupa URL http(s) atau unggahan media resmi.'),
  foto_keterangan: z.string().trim().max(200).nullable().optional(),
});

export const programFormSchema = z.object({
  nama: z.string().trim().min(3, 'Nama program minimal 3 karakter.').max(100),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug program minimal 2 karakter.')
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung (-).'),
  jenjang: z.string().trim().min(3, 'Jenjang setara wajib diisi.').max(120),
  deskripsi: z.string().trim().min(15, 'Deskripsi program minimal 15 karakter.').max(3000),
  kurikulum: z.string().trim().min(3, 'Kurikulum wajib diisi.').max(120),
  akreditasi: z.string().trim().min(1, 'Akreditasi wajib diisi.').max(30),
  aktif: z.boolean(),
  urutan: z.coerce.number().int().min(1).max(99),
});

export const berandaContentSchema = z.object({
  judul_hero: z.string().trim().min(5, 'Judul utama minimal 5 karakter.').max(180),
  subjudul_hero: z.string().trim().min(10, 'Subjudul hero minimal 10 karakter.').max(400),
  teks_tombol_utama: z.string().trim().min(2, 'Teks tombol utama wajib diisi.').max(40),
  teks_tautan_wa: z.string().trim().min(2, 'Teks tautan kontak wajib diisi.').max(60),
  foto_hero: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine(isSafeMediaUrl, 'Tautan foto hero harus valid.'),
  foto_hero_keterangan: z.string().trim().max(200),
  judul_bagian_program: z.string().trim().min(4, 'Judul bagian program wajib diisi.').max(120),
  judul_bagian_alur: z.string().trim().min(4, 'Judul bagian alur wajib diisi.').max(120),
});

export const profilContentSchema = z.object({
  nama_lembaga: z.string().trim().min(3).max(120),
  npsn: z.string().trim().min(4).max(30),
  yayasan: z.string().trim().min(3).max(160),
  kecamatan: z.string().trim().min(3).max(100),
  kabupaten: z.string().trim().min(3).max(100),
  provinsi: z.string().trim().min(3).max(100),
  status_lembaga: z.string().trim().min(3).max(80),
  kurikulum: z.string().trim().min(3).max(100),
  akreditasi: z.string().trim().min(1).max(30),
  izin_operasional: z.string().trim().min(2).max(160),
  tahun_berdiri: z.string().trim().min(2).max(80),
  ketua: z.string().trim().min(2).max(120),
  foto_profil: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine(isSafeMediaUrl, 'Tautan foto profil harus valid.'),
  foto_profil_keterangan: z.string().trim().max(200).optional().default(''),
  sejarah: z.string().trim().min(15, 'Sejarah singkat minimal 15 karakter.').max(4000),
  visi: z.string().trim().min(5, 'Visi lembaga wajib diisi.').max(600),
  misi: z.array(z.string().trim().min(3)).min(1, 'Minimal satu butir misi.'),
});

export const infoPendaftaranContentSchema = z.object({
  ringkasan: z.string().trim().min(10).max(600),
  jadwal_pendaftaran: z.string().trim().min(5).max(500),
  syarat: z.array(z.string().trim().min(3)).min(1, 'Minimal satu syarat pendaftaran.'),
  alur: z
    .array(
      z.object({
        langkah: z.coerce.number().int().min(1).max(20),
        judul: z.string().trim().min(3).max(120),
        deskripsi: z.string().trim().min(5).max(400),
      })
    )
    .min(1, 'Minimal satu langkah alur pendaftaran.'),
});

export const kontakContentSchema = z.object({
  alamat: z.string().trim().min(5, 'Alamat sekretariat wajib diisi.').max(350),
  email: z.string().trim().email('Format email tidak valid.').max(160),
  nomor_whatsapp: z.string().trim().max(80),
  whatsapp_tautan: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^\+?[\d\s-]{8,30}$/.test(value),
      'Nomor WhatsApp tidak valid.'
    )
    .max(30),
  instagram: z.string().trim().min(2, 'Akun Instagram wajib diisi.').max(120),
  instagram_url: z
    .string()
    .trim()
    .refine(isSafeExternalUrl, 'URL Instagram harus diawali https:// atau http://'),
  tiktok: z.string().trim().min(2).max(120),
  tiktok_url: z
    .string()
    .trim()
    .refine(isSafeExternalUrl, 'URL TikTok harus diawali https:// atau http://'),
  jam_layanan: z.string().trim().min(3, 'Jam layanan wajib diisi.').max(160),
  peta_label: z.string().trim().min(3, 'Label lokasi peta wajib diisi.').max(160),
  peta_url: z
    .string()
    .trim()
    .refine(isSafeExternalUrl, 'URL Google Maps harus diawali https:// atau http://'),
});

export const registrationUpdateSchema = z.object({
  status: z.enum(['Baru', 'Dihubungi', 'Terverifikasi', 'Ditolak']),
  catatan_admin: z.string().trim().max(500).nullable().optional(),
});

export const createTutorSchema = z.object({
  nama: z.string().trim().min(2, 'Nama tutor minimal 2 karakter.').max(100),
  email: z.string().trim().email('Format email tidak valid.'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter.').max(100),
});

export const updateTutorSchema = z.object({
  aktif: z.boolean().optional(),
  password: z.string().min(8, 'Kata sandi baru minimal 8 karakter.').max(100).optional(),
  nama: z.string().trim().min(2).max(100).optional(),
});

export const knowledgeFormSchema = z.object({
  kategori: z.enum(['faq', 'jadwal', 'syarat_pendaftaran', 'kontak'], {
    message: 'Kategori harus salah satu dari FAQ, Jadwal, Syarat Pendaftaran, atau Kontak.',
  }),
  topik: z
    .string()
    .trim()
    .min(4, 'Topik atau pertanyaan minimal 4 karakter.')
    .max(200, 'Topik maksimal 200 karakter.'),
  isi: z
    .string()
    .trim()
    .min(10, 'Isi jawaban resmi minimal 10 karakter.')
    .max(4000, 'Isi jawaban maksimal 4000 karakter.'),
  status: z.enum(['draf', 'disetujui'], {
    message: 'Status entri harus draf atau disetujui.',
  }),
});

