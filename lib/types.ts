export type ProgramName = string;

export type RegistrationStatus = 'Baru' | 'Dihubungi' | 'Terverifikasi' | 'Ditolak';

export type UserRole = 'admin' | 'tutor';

export interface StaffProfile {
  id: string;
  nama: string;
  email: string;
  peran: UserRole;
  aktif: boolean;
  created_at?: string;
}

export interface Program {
  id: string;
  slug: string;
  nama: string;
  jenjang: string;
  deskripsi: string;
  kurikulum: string;
  akreditasi: string;
  aktif?: boolean;
  urutan: number;
}

export interface NewsItem {
  id: string;
  judul: string;
  slug: string;
  ringkasan: string;
  isi: string;
  gambar: string | null;
  gambar_keterangan: string | null;
  status: 'draf' | 'terbit';
  penulis_nama: string;
  tanggal_terbit: string | null;
  updated_at?: string;
}

export interface ActivityItem {
  id: string;
  judul: string;
  slug: string;
  tanggal: string;
  lokasi: string;
  deskripsi: string;
  foto: string | null;
  foto_keterangan: string | null;
}

export interface SiteContentBeranda {
  judul_hero: string;
  subjudul_hero: string;
  teks_tombol_utama: string;
  teks_tautan_wa: string;
  foto_hero: string | null;
  foto_hero_keterangan: string;
  judul_bagian_program: string;
  judul_bagian_alur: string;
}

export interface SiteContentProfil {
  nama_lembaga: string;
  npsn: string;
  yayasan: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  status_lembaga: string;
  kurikulum: string;
  akreditasi: string;
  izin_operasional: string;
  tahun_berdiri: string;
  ketua: string;
  foto_profil?: string | null;
  foto_profil_keterangan?: string;
  sejarah: string;
  visi: string;
  misi: string[];
}

export interface SiteContentKontak {
  alamat: string;
  email: string;
  nomor_whatsapp: string;
  whatsapp_tautan: string;
  instagram: string;
  instagram_url: string;
  tiktok: string;
  tiktok_url: string;
  jam_layanan: string;
  peta_label: string;
  peta_url: string;
}

export interface RegistrationStep {
  langkah: number;
  judul: string;
  deskripsi: string;
}

export interface SiteContentInfoPendaftaran {
  ringkasan: string;
  jadwal_pendaftaran: string;
  syarat: string[];
  alur: RegistrationStep[];
}

export interface RegistrationFormValues {
  nama_calon: string;
  tanggal_lahir: string;
  program: string;
  nama_wali: string;
  no_whatsapp: string;
  alamat: string;
  persetujuan_data: boolean;
}

export interface RegistrationRecord extends RegistrationFormValues {
  id: string;
  nomor_referensi: string;
  program_id?: string | null;
  status: RegistrationStatus;
  catatan_admin?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface DashboardStats {
  pendaftarBaru: number;
  totalPendaftar: number;
  beritaTerbit: number;
  beritaDraf: number;
  kegiatanAktif: number;
  programAktif: number;
}

export type KnowledgeCategory = 'faq' | 'jadwal' | 'syarat_pendaftaran' | 'kontak';

export type KnowledgeStatus = 'draf' | 'disetujui';

export interface KnowledgeEntry {
  id: string;
  kategori: KnowledgeCategory;
  topik: string;
  isi: string;
  status: KnowledgeStatus;
  created_at?: string;
  updated_at?: string;
}

export type ChatResultType = 'terjawab' | 'fallback' | 'biaya' | 'galat';

export interface ChatLogEntry {
  id: string;
  waktu: string;
  pertanyaan: string;
  jenis_hasil: ChatResultType;
}

