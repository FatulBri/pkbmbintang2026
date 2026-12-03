import crypto from 'node:crypto';
import {
  SEED_ACTIVITIES,
  SEED_BERANDA,
  SEED_INFO_PENDAFTARAN,
  SEED_KNOWLEDGE_ENTRIES,
  SEED_KONTAK,
  SEED_NEWS,
  SEED_PROFIL,
  SEED_PROGRAMS,
} from '@/lib/data/seed-fallback';
import type {
  ActivityItem,
  ChatLogEntry,
  KnowledgeEntry,
  NewsItem,
  Program,
  RegistrationRecord,
  SiteContentBeranda,
  SiteContentInfoPendaftaran,
  SiteContentKontak,
  SiteContentProfil,
  UserRole,
} from '@/lib/types';

export interface PreviewUserRecord {
  id: string;
  nama: string;
  email: string;
  peran: UserRole;
  aktif: boolean;
  passwordSalt: string;
  passwordHash: string;
  created_at: string;
}

export interface PreviewMediaFile {
  id: string;
  contentType: string;
  buffer: Uint8Array;
  createdAt: string;
}

export interface PreviewStore {
  programs: Program[];
  news: NewsItem[];
  activities: ActivityItem[];
  siteContent: {
    beranda: SiteContentBeranda;
    profil: SiteContentProfil;
    kontak: SiteContentKontak;
    info_pendaftaran: SiteContentInfoPendaftaran;
  };
  registrations: RegistrationRecord[];
  knowledgeEntries: KnowledgeEntry[];
  chatLogs: ChatLogEntry[];
  users: PreviewUserRecord[];
  mediaFiles: Map<string, PreviewMediaFile>;
}

const INITIAL_REGISTRATIONS: RegistrationRecord[] = [
  {
    id: 'reg-seed-1',
    nomor_referensi: 'REG-20261202-0104',
    nama_calon: 'Siti Aminah',
    tanggal_lahir: '2006-04-12',
    program: 'Paket C IPS',
    nama_wali: 'Hendra Wijaya',
    no_whatsapp: '6281290001104',
    alamat: 'Kp. Kadu Agung, Kec. Tigaraksa, Kab. Tangerang',
    persetujuan_data: true,
    status: 'Baru',
    catatan_admin: null,
    created_at: '2026-12-02T03:15:00Z',
    updated_at: '2026-12-02T03:15:00Z',
  },
  {
    id: 'reg-seed-2',
    nomor_referensi: 'REG-20261201-0103',
    nama_calon: 'Ahmad Fauzi',
    tanggal_lahir: '2010-08-21',
    program: 'Paket B',
    nama_wali: 'Nurhayati',
    no_whatsapp: '6281380002203',
    alamat: 'Perumahan Sudirman Indah, Kec. Tigaraksa',
    persetujuan_data: true,
    status: 'Dihubungi',
    catatan_admin: 'Sudah dijadwalkan verifikasi berkas hari Sabtu.',
    created_at: '2026-12-01T09:30:00Z',
    updated_at: '2026-12-01T14:10:00Z',
  },
  {
    id: 'reg-seed-3',
    nomor_referensi: 'REG-20261130-0102',
    nama_calon: 'Dewi Lestari',
    tanggal_lahir: '2005-02-09',
    program: 'Paket C IPS',
    nama_wali: 'Suryadi',
    no_whatsapp: '6285770003302',
    alamat: 'Desa Pasir Nangka, Kec. Tigaraksa',
    persetujuan_data: true,
    status: 'Terverifikasi',
    catatan_admin: 'Berkas KK, akta lahir, dan ijazah SMP lengkap.',
    created_at: '2026-11-30T07:45:00Z',
    updated_at: '2026-12-01T10:00:00Z',
  },
  {
    id: 'reg-seed-4',
    nomor_referensi: 'REG-20261129-0101',
    nama_calon: 'Rizky Pratama',
    tanggal_lahir: '2014-01-17',
    program: 'Paket A',
    nama_wali: 'Mulyana',
    no_whatsapp: '6281910004401',
    alamat: 'Desa Sodong, Kec. Tigaraksa',
    persetujuan_data: true,
    status: 'Ditolak',
    catatan_admin: 'Pendaftar membatalkan pengajuan karena pindah domisili.',
    created_at: '2026-11-29T11:00:00Z',
    updated_at: '2026-11-30T08:20:00Z',
  },
];

const globalStoreContainer = globalThis as typeof globalThis & {
  __pkbmPreviewStore?: PreviewStore;
};

export function hashPasswordScrypt(password: string, existingSalt?: string): {
  salt: string;
  hash: string;
} {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPasswordScrypt(
  password: string,
  salt: string,
  expectedHash: string
): boolean {
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function seedUsersFromEnv(): PreviewUserRecord[] {
  const list: PreviewUserRecord[] = [];
  const adminEmail = process.env.PREVIEW_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.PREVIEW_ADMIN_PASSWORD;
  if (adminEmail && adminPassword && adminPassword.length >= 8) {
    const { salt, hash } = hashPasswordScrypt(adminPassword);
    list.push({
      id: 'preview-admin-1',
      nama: 'Pengurus Admin PKBM Bintang',
      email: adminEmail,
      peran: 'admin',
      aktif: true,
      passwordSalt: salt,
      passwordHash: hash,
      created_at: new Date().toISOString(),
    });
  }

  const tutorEmail = process.env.PREVIEW_TUTOR_EMAIL?.trim().toLowerCase();
  const tutorPassword = process.env.PREVIEW_TUTOR_PASSWORD;
  if (tutorEmail && tutorPassword && tutorPassword.length >= 8) {
    const { salt, hash } = hashPasswordScrypt(tutorPassword);
    list.push({
      id: 'preview-tutor-1',
      nama: 'Tutor PKBM Bintang',
      email: tutorEmail,
      peran: 'tutor',
      aktif: true,
      passwordSalt: salt,
      passwordHash: hash,
      created_at: new Date().toISOString(),
    });
  }

  return list;
}

export function getPreviewStore(): PreviewStore {
  if (!globalStoreContainer.__pkbmPreviewStore) {
    globalStoreContainer.__pkbmPreviewStore = {
      programs: SEED_PROGRAMS.map((item) => ({ ...item })),
      news: SEED_NEWS.map((item) => ({ ...item })),
      activities: SEED_ACTIVITIES.map((item) => ({ ...item })),
      siteContent: {
        beranda: { ...SEED_BERANDA },
        profil: { ...SEED_PROFIL, misi: [...SEED_PROFIL.misi] },
        kontak: { ...SEED_KONTAK },
        info_pendaftaran: {
          ...SEED_INFO_PENDAFTARAN,
          syarat: [...SEED_INFO_PENDAFTARAN.syarat],
          alur: SEED_INFO_PENDAFTARAN.alur.map((s) => ({ ...s })),
        },
      },
      registrations: INITIAL_REGISTRATIONS.map((item) => ({ ...item })),
      knowledgeEntries: SEED_KNOWLEDGE_ENTRIES.map((item) => ({ ...item })),
      chatLogs: [],
      users: seedUsersFromEnv(),
      mediaFiles: new Map<string, PreviewMediaFile>(),
    };
  }
  return globalStoreContainer.__pkbmPreviewStore;
}
